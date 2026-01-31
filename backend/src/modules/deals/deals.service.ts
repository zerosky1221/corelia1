import { Prisma, DealStatus, TransactionType } from '@prisma/client';
import { prisma } from '../../utils/db.js';
import {
  notFound,
  forbidden,
  invalidStatus,
  insufficientBalance,
} from '../../middleware/error.middleware.js';
import { getPaginationParams, getOffset } from '../../utils/response.js';
import { config } from '../../config/index.js';
import { CreateDealInput, DisputeDealInput, DealsQuery } from './deals.schema.js';
import { DealStatusTransitions } from '../../types/index.js';
import { calculateFees, FeesResult } from '../../utils/fees.js';
import { v4 as uuidv4 } from 'uuid';

export class DealsService {
  async getDeals(userId: string, query: DealsQuery) {
    const pagination = getPaginationParams(query);

    const where: Prisma.DealWhereInput = {};

    if (query.role === 'buyer') {
      where.buyerId = userId;
    } else if (query.role === 'seller') {
      where.sellerId = userId;
    } else {
      where.OR = [{ buyerId: userId }, { sellerId: userId }];
    }

    if (query.status) {
      where.status = query.status as DealStatus;
    }

    const [deals, total] = await Promise.all([
      prisma.deal.findMany({
        where,
        include: {
          asset: true,
          buyer: true,
          seller: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: getOffset(pagination),
        take: pagination.limit,
      }),
      prisma.deal.count({ where }),
    ]);

    return {
      items: deals.map((d) => this.formatDeal(d)),
      total,
      pagination,
    };
  }

  async getDealById(userId: string, dealId: string) {
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
      include: {
        asset: true,
        buyer: true,
        seller: true,
        messages: {
          include: { sender: true },
          orderBy: { createdAt: 'asc' },
        },
        review: true,
        dispute: true,
      },
    });

    if (!deal) {
      notFound('Deal not found');
    }

    if (deal!.buyerId !== userId && deal!.sellerId !== userId) {
      forbidden('You are not a participant of this deal');
    }

    return this.formatDeal(deal!);
  }

  async createDeal(userId: string, input: CreateDealInput) {
    // Get user for fee calculation
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      notFound('User not found');
    }

    // Calculate fees based on user's monthly volume
    const fees = calculateFees(
      input.price,
      Number(user!.monthlyVolume),
      input.useEscrow !== false
    );

    // Determine buyer/seller based on role
    const isBuyer = input.role === 'buyer' || !input.role;

    // If asset from marketplace
    if (input.assetId) {
      const asset = await prisma.asset.findUnique({
        where: { id: input.assetId },
        include: { seller: true },
      });

      if (!asset) {
        notFound('Asset not found');
      }

      if (asset!.status !== 'ACTIVE') {
        invalidStatus('Asset is not available for purchase');
      }

      if (asset!.sellerId === userId) {
        forbidden('You cannot buy your own asset');
      }

      // Create deal and reserve asset
      const deal = await prisma.$transaction(async (tx) => {
        // Update asset status
        await tx.asset.update({
          where: { id: asset!.id },
          data: { status: 'RESERVED' },
        });

        // Create deal
        const newDeal = await tx.deal.create({
          data: {
            assetId: asset!.id,
            buyerId: userId,
            sellerId: asset!.sellerId,
            amount: asset!.price,
            platformFee: fees.platformFee,
            escrowFee: fees.escrowFee,
            totalAmount: fees.total,
            fee: fees.platformFee, // Legacy field
            useEscrow: input.useEscrow !== false,
            deliveryTerms: input.deliveryTerms || '',
            inspectionPeriod: input.inspectionPeriod || 3,
          },
          include: {
            asset: true,
            buyer: true,
            seller: true,
          },
        });

        // Create system message
        await tx.message.create({
          data: {
            dealId: newDeal.id,
            message: 'Deal created. Waiting for buyer payment.',
            type: 'SYSTEM',
          },
        });

        return newDeal;
      });

      return this.formatDeal(deal);
    }

    // Custom deal (without marketplace asset)
    const inviteToken = uuidv4();

    const deal = await prisma.$transaction(async (tx) => {
      const newDeal = await tx.deal.create({
        data: {
          buyerId: isBuyer ? userId : (input.sellerId || userId),
          sellerId: isBuyer ? input.sellerId : userId,

          // Custom asset info
          customAssetName: input.customAssetName,
          customAssetType: input.customAssetType,
          customDescription: input.customDescription,
          customImages: input.customImages || [],

          // Pricing
          amount: input.price,
          platformFee: fees.platformFee,
          escrowFee: fees.escrowFee,
          totalAmount: fees.total,
          fee: fees.platformFee, // Legacy field

          // Terms
          useEscrow: input.useEscrow !== false,
          deliveryTerms: input.deliveryTerms || '',
          inspectionPeriod: input.inspectionPeriod || 3,

          // Status
          status: input.sellerId ? 'AWAITING_SELLER' : 'PENDING',

          // Invite
          counterpartyEmail: input.counterpartyEmail,
          inviteToken: inviteToken,
          inviteSentAt: input.counterpartyEmail ? new Date() : null,
        },
        include: {
          asset: true,
          buyer: true,
          seller: true,
        },
      });

      // Create system message
      await tx.message.create({
        data: {
          dealId: newDeal.id,
          message: input.sellerId
            ? 'Deal created. Waiting for seller to accept.'
            : 'Deal created. Waiting for counterparty.',
          type: 'SYSTEM',
        },
      });

      return newDeal;
    });

    return this.formatDeal(deal);
  }

  async calculateFeesForUser(userId: string | null, amount: number, useEscrow: boolean): Promise<FeesResult> {
    let monthlyVolume = 0;
    if (userId) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      monthlyVolume = user ? Number(user.monthlyVolume) : 0;
    }

    return calculateFees(amount, monthlyVolume, useEscrow);
  }

  async acceptDeal(userId: string, dealId: string) {
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
    });

    if (!deal) {
      notFound('Deal not found');
    }

    // Only pending seller can accept, or assign self as seller
    if (deal!.sellerId && deal!.sellerId !== userId) {
      forbidden('Not authorized');
    }

    const updatedDeal = await prisma.$transaction(async (tx) => {
      const updated = await tx.deal.update({
        where: { id: dealId },
        data: {
          sellerId: userId,
          status: 'AWAITING_PAYMENT',
          sellerConfirmed: true,
        },
        include: {
          asset: true,
          buyer: true,
          seller: true,
        },
      });

      await tx.message.create({
        data: {
          dealId,
          message: 'Seller accepted the deal. Waiting for buyer payment.',
          type: 'SYSTEM',
        },
      });

      return updated;
    });

    return this.formatDeal(updatedDeal);
  }

  async payDeal(userId: string, dealId: string) {
    const deal = await this.getDealWithCheck(dealId, userId, 'buyer');

    if (deal.status !== 'PENDING_PAYMENT') {
      invalidStatus('Deal is not awaiting payment');
    }

    // Check buyer balance
    const buyer = await prisma.user.findUnique({ where: { id: userId } });
    const totalAmount = deal.amount.add(deal.fee);

    if (buyer!.balance.lessThan(totalAmount)) {
      insufficientBalance('Insufficient balance to pay for this deal');
    }

    // Process payment
    const updatedDeal = await prisma.$transaction(async (tx) => {
      // Freeze buyer funds
      const balanceBefore = buyer!.balance;
      const balanceAfter = balanceBefore.sub(totalAmount);
      const frozenAfter = buyer!.frozenBalance.add(totalAmount);

      await tx.user.update({
        where: { id: userId },
        data: {
          balance: balanceAfter,
          frozenBalance: frozenAfter,
        },
      });

      // Create transaction record
      await tx.transaction.create({
        data: {
          type: 'ESCROW_HOLD',
          amount: totalAmount.negated(),
          balanceBefore,
          balanceAfter,
          userId,
          dealId,
          description: `Escrow hold for deal ${dealId}`,
        },
      });

      // Update deal status
      const updated = await tx.deal.update({
        where: { id: dealId },
        data: { status: 'PAYMENT_HELD' },
        include: {
          asset: true,
          buyer: true,
          seller: true,
        },
      });

      // System message
      await tx.message.create({
        data: {
          dealId,
          message: 'Payment received. Funds are held in escrow.',
          type: 'SYSTEM',
        },
      });

      return updated;
    });

    return this.formatDeal(updatedDeal);
  }

  async confirmTransfer(userId: string, dealId: string) {
    const deal = await this.getDealWithCheck(dealId, userId, 'seller');

    if (deal.status !== 'PAYMENT_HELD') {
      invalidStatus('Payment must be held before confirming transfer');
    }

    const updatedDeal = await prisma.$transaction(async (tx) => {
      const updated = await tx.deal.update({
        where: { id: dealId },
        data: { status: 'ASSET_TRANSFERRED' },
        include: {
          asset: true,
          buyer: true,
          seller: true,
        },
      });

      await tx.message.create({
        data: {
          dealId,
          message: 'Seller confirmed asset transfer. Waiting for buyer confirmation.',
          type: 'SYSTEM',
        },
      });

      return updated;
    });

    return this.formatDeal(updatedDeal);
  }

  async confirmReceipt(userId: string, dealId: string) {
    const deal = await this.getDealWithCheck(dealId, userId, 'buyer');

    if (deal.status !== 'ASSET_TRANSFERRED') {
      invalidStatus('Seller must confirm transfer first');
    }

    const updatedDeal = await prisma.$transaction(async (tx) => {
      // Release funds to seller
      const seller = await tx.user.findUnique({ where: { id: deal.sellerId } });
      const buyer = await tx.user.findUnique({ where: { id: deal.buyerId } });

      const sellerAmount = deal.amount;
      const sellerBalanceBefore = seller!.balance;
      const sellerBalanceAfter = sellerBalanceBefore.add(sellerAmount);

      await tx.user.update({
        where: { id: deal.sellerId },
        data: {
          balance: sellerBalanceAfter,
          dealsCompleted: { increment: 1 },
        },
      });

      await tx.transaction.create({
        data: {
          type: 'ESCROW_RELEASE',
          amount: sellerAmount,
          balanceBefore: sellerBalanceBefore,
          balanceAfter: sellerBalanceAfter,
          userId: deal.sellerId,
          dealId,
          description: `Payment received for deal ${dealId}`,
        },
      });

      // Unfreeze and deduct from buyer
      const totalAmount = deal.amount.add(deal.fee);
      await tx.user.update({
        where: { id: deal.buyerId },
        data: {
          frozenBalance: buyer!.frozenBalance.sub(totalAmount),
          dealsCompleted: { increment: 1 },
        },
      });

      // Mark asset as sold
      await tx.asset.update({
        where: { id: deal.assetId },
        data: { status: 'SOLD' },
      });

      // Update deal
      const updated = await tx.deal.update({
        where: { id: dealId },
        data: { status: 'COMPLETED' },
        include: {
          asset: true,
          buyer: true,
          seller: true,
        },
      });

      await tx.message.create({
        data: {
          dealId,
          message: 'Deal completed successfully!',
          type: 'SYSTEM',
        },
      });

      return updated;
    });

    return this.formatDeal(updatedDeal);
  }

  async cancelDeal(userId: string, dealId: string) {
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
      include: { buyer: true, seller: true, asset: true },
    });

    if (!deal) {
      notFound('Deal not found');
    }

    if (deal!.buyerId !== userId && deal!.sellerId !== userId) {
      forbidden('You are not a participant of this deal');
    }

    const validStatuses = DealStatusTransitions[deal!.status];
    if (!validStatuses.includes('CANCELLED')) {
      invalidStatus('Deal cannot be cancelled in current status');
    }

    const updatedDeal = await prisma.$transaction(async (tx) => {
      // If payment was held, refund buyer
      if (deal!.status === 'PAYMENT_HELD') {
        const buyer = await tx.user.findUnique({ where: { id: deal!.buyerId } });
        const totalAmount = deal!.amount.add(deal!.fee);

        await tx.user.update({
          where: { id: deal!.buyerId },
          data: {
            balance: buyer!.balance.add(totalAmount),
            frozenBalance: buyer!.frozenBalance.sub(totalAmount),
          },
        });

        await tx.transaction.create({
          data: {
            type: 'ESCROW_REFUND',
            amount: totalAmount,
            balanceBefore: buyer!.balance,
            balanceAfter: buyer!.balance.add(totalAmount),
            userId: deal!.buyerId,
            dealId,
            description: `Refund for cancelled deal ${dealId}`,
          },
        });
      }

      // Restore asset
      await tx.asset.update({
        where: { id: deal!.assetId },
        data: { status: 'ACTIVE' },
      });

      // Update deal
      const updated = await tx.deal.update({
        where: { id: dealId },
        data: { status: 'CANCELLED' },
        include: {
          asset: true,
          buyer: true,
          seller: true,
        },
      });

      await tx.message.create({
        data: {
          dealId,
          message: 'Deal has been cancelled.',
          type: 'SYSTEM',
        },
      });

      return updated;
    });

    return this.formatDeal(updatedDeal);
  }

  async openDispute(userId: string, dealId: string, input: DisputeDealInput) {
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
    });

    if (!deal) {
      notFound('Deal not found');
    }

    if (deal!.buyerId !== userId && deal!.sellerId !== userId) {
      forbidden('You are not a participant of this deal');
    }

    const validStatuses = ['PAYMENT_HELD', 'ASSET_TRANSFERRED'];
    if (!validStatuses.includes(deal!.status)) {
      invalidStatus('Dispute can only be opened for deals with held payment');
    }

    const updatedDeal = await prisma.$transaction(async (tx) => {
      await tx.dispute.create({
        data: {
          dealId,
          reason: input.reason,
        },
      });

      const updated = await tx.deal.update({
        where: { id: dealId },
        data: { status: 'DISPUTED' },
        include: {
          asset: true,
          buyer: true,
          seller: true,
        },
      });

      await tx.message.create({
        data: {
          dealId,
          message: `Dispute opened: ${input.reason}`,
          type: 'SYSTEM',
        },
      });

      return updated;
    });

    return this.formatDeal(updatedDeal);
  }

  private async getDealWithCheck(
    dealId: string,
    userId: string,
    requiredRole: 'buyer' | 'seller'
  ) {
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
    });

    if (!deal) {
      notFound('Deal not found');
    }

    const roleId = requiredRole === 'buyer' ? deal!.buyerId : deal!.sellerId;
    if (roleId !== userId) {
      forbidden(`Only the ${requiredRole} can perform this action`);
    }

    return deal!;
  }

  private formatDeal(deal: any) {
    return {
      id: deal.id,
      status: deal.status,
      amount: deal.amount.toString(),
      fee: deal.fee.toString(),
      txHash: deal.txHash,
      createdAt: deal.createdAt.toISOString(),
      updatedAt: deal.updatedAt.toISOString(),
      // Custom asset fields for deals without marketplace asset
      customAssetName: deal.customAssetName,
      customAssetType: deal.customAssetType,
      customDescription: deal.customDescription,
      customImages: deal.customImages,
      asset: deal.asset
        ? {
            id: deal.asset.id,
            title: deal.asset.title,
            images: deal.asset.images,
            category: deal.asset.category,
          }
        : null,
      buyer: deal.buyer
        ? {
            id: deal.buyer.id,
            username: deal.buyer.username,
            firstName: deal.buyer.firstName,
            avatarUrl: deal.buyer.avatarUrl,
          }
        : null,
      seller: deal.seller
        ? {
            id: deal.seller.id,
            username: deal.seller.username,
            firstName: deal.seller.firstName,
            avatarUrl: deal.seller.avatarUrl,
          }
        : null,
      messages: deal.messages?.map((m: any) => ({
        id: m.id,
        message: m.message,
        type: m.type,
        attachments: m.attachments,
        createdAt: m.createdAt.toISOString(),
        sender: m.sender
          ? {
              id: m.sender.id,
              username: m.sender.username,
              firstName: m.sender.firstName,
              avatarUrl: m.sender.avatarUrl,
            }
          : null,
      })),
      review: deal.review,
      dispute: deal.dispute,
    };
  }
}
