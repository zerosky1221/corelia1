import { Prisma, AuctionStatus, AssetCategory } from '@prisma/client';
import { prisma } from '../../utils/db.js';
import { notFound, forbidden, badRequest } from '../../middleware/error.middleware.js';
import { getPaginationParams, getOffset } from '../../utils/response.js';
import {
  calculateAuctionFees,
  getNextMinBid,
  parseDuration,
  shouldAutoExtend,
  getExtendedEndTime,
} from '../../utils/auctionFees.js';

export interface CreateAuctionInput {
  title: string;
  description: string;
  category: string;
  images: string[];
  startingPrice: number;
  reservePrice?: number;
  buyNowPrice?: number;
  duration: string;
  autoExtend?: boolean;
}

export interface PlaceBidInput {
  amount: number;
  maxBid?: number;
}

export class AuctionsService {
  async create(userId: string, input: CreateAuctionInput) {
    const durationMs = parseDuration(input.duration);
    const endTime = new Date(Date.now() + durationMs);

    const fees = calculateAuctionFees(input.startingPrice);

    const auction = await prisma.auction.create({
      data: {
        title: input.title,
        description: input.description,
        category: input.category as AssetCategory,
        images: input.images,
        startingPrice: input.startingPrice,
        reservePrice: input.reservePrice || null,
        buyNowPrice: input.buyNowPrice || null,
        currentBid: 0,
        bidIncrement: 1,
        endTime,
        autoExtend: input.autoExtend !== false,
        sellerId: userId,
        status: 'ACTIVE',
        sellerFee: fees.sellerFee,
        buyerFee: fees.buyerFee,
      },
      include: {
        seller: {
          select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true, rating: true },
        },
      },
    });

    return this.formatAuction(auction);
  }

  async getAll(query: { category?: string; status?: string; page?: string; limit?: string }) {
    const paginationParams = getPaginationParams(query);
    const { page, limit } = paginationParams;
    const offset = getOffset(paginationParams);

    const where: Prisma.AuctionWhereInput = {
      status: 'ACTIVE',
      endTime: { gt: new Date() },
    };

    if (query.category) {
      where.category = query.category as AssetCategory;
    }

    const [auctions, total] = await Promise.all([
      prisma.auction.findMany({
        where,
        include: {
          seller: {
            select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true, rating: true },
          },
          _count: { select: { bids: true, watchers: true } },
        },
        orderBy: { endTime: 'asc' },
        skip: offset,
        take: limit,
      }),
      prisma.auction.count({ where }),
    ]);

    return {
      items: auctions.map((a) => this.formatAuction(a)),
      total,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getById(auctionId: string, userId?: string) {
    const auction = await prisma.auction.findUnique({
      where: { id: auctionId },
      include: {
        seller: {
          select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true, rating: true },
        },
        winner: {
          select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true },
        },
        bids: {
          include: {
            bidder: {
              select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
        _count: { select: { bids: true, watchers: true } },
      },
    });

    if (!auction) {
      notFound('Auction not found');
    }

    // Increment view count
    await prisma.auction.update({
      where: { id: auctionId },
      data: { viewCount: { increment: 1 } },
    });

    // Check if user is watching
    let isWatching = false;
    if (userId) {
      const watcher = await prisma.auctionWatcher.findUnique({
        where: { auctionId_userId: { auctionId, userId } },
      });
      isWatching = !!watcher;
    }

    return {
      ...this.formatAuction(auction),
      bids: auction!.bids.map((b) => ({
        id: b.id,
        amount: Number(b.amount),
        isWinning: b.isWinning,
        createdAt: b.createdAt.toISOString(),
        bidder: b.bidder,
      })),
      isWatching,
    };
  }

  async placeBid(auctionId: string, userId: string, input: PlaceBidInput) {
    const auction = await prisma.auction.findUnique({ where: { id: auctionId } });

    if (!auction) {
      notFound('Auction not found');
    }

    if (auction!.status !== 'ACTIVE') {
      badRequest('Auction is not active');
    }

    if (new Date() > auction!.endTime) {
      badRequest('Auction has ended');
    }

    if (auction!.sellerId === userId) {
      forbidden('Cannot bid on your own auction');
    }

    const minBid = Number(auction!.currentBid) > 0
      ? getNextMinBid(Number(auction!.currentBid))
      : Number(auction!.startingPrice);

    if (input.amount < minBid) {
      badRequest(`Minimum bid is $${minBid}`);
    }

    // Check for auto-extend
    let newEndTime = auction!.endTime;
    if (shouldAutoExtend(auction!.endTime, auction!.autoExtend, auction!.extendMinutes)) {
      newEndTime = getExtendedEndTime(auction!.endTime, auction!.extendMinutes);
    }

    // Create bid and update auction in transaction
    const result = await prisma.$transaction(async (tx) => {
      // Mark all previous bids as not winning
      await tx.bid.updateMany({
        where: { auctionId, isWinning: true },
        data: { isWinning: false },
      });

      // Create new bid
      const bid = await tx.bid.create({
        data: {
          auctionId,
          bidderId: userId,
          amount: input.amount,
          maxBid: input.maxBid || null,
          isAutoBid: !!input.maxBid,
          isWinning: true,
        },
        include: {
          bidder: {
            select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true },
          },
        },
      });

      // Calculate new fees based on current bid
      const fees = calculateAuctionFees(input.amount);

      // Update auction
      const updatedAuction = await tx.auction.update({
        where: { id: auctionId },
        data: {
          currentBid: input.amount,
          bidCount: { increment: 1 },
          endTime: newEndTime,
          sellerFee: fees.sellerFee,
          buyerFee: fees.buyerFee,
        },
        include: {
          seller: {
            select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true, rating: true },
          },
        },
      });

      return { bid, auction: updatedAuction };
    });

    return {
      bid: {
        id: result.bid.id,
        amount: Number(result.bid.amount),
        isWinning: result.bid.isWinning,
        createdAt: result.bid.createdAt.toISOString(),
        bidder: result.bid.bidder,
      },
      auction: this.formatAuction(result.auction),
    };
  }

  async buyNow(auctionId: string, userId: string) {
    const auction = await prisma.auction.findUnique({ where: { id: auctionId } });

    if (!auction) {
      notFound('Auction not found');
    }

    if (auction!.status !== 'ACTIVE') {
      badRequest('Auction is not active');
    }

    if (!auction!.buyNowPrice) {
      badRequest('Buy Now is not available for this auction');
    }

    if (auction!.sellerId === userId) {
      forbidden('Cannot buy your own auction');
    }

    const buyNowPrice = Number(auction!.buyNowPrice);
    const fees = calculateAuctionFees(buyNowPrice);

    const result = await prisma.$transaction(async (tx) => {
      // Create winning bid
      const bid = await tx.bid.create({
        data: {
          auctionId,
          bidderId: userId,
          amount: buyNowPrice,
          isWinning: true,
        },
      });

      // Update auction as sold
      const updatedAuction = await tx.auction.update({
        where: { id: auctionId },
        data: {
          status: 'SOLD',
          currentBid: buyNowPrice,
          winnerId: userId,
          winningBidId: bid.id,
          bidCount: { increment: 1 },
          sellerFee: fees.sellerFee,
          buyerFee: fees.buyerFee,
        },
        include: {
          seller: {
            select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true, rating: true },
          },
          winner: {
            select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true },
          },
        },
      });

      return updatedAuction;
    });

    return this.formatAuction(result);
  }

  async toggleWatch(auctionId: string, userId: string) {
    const auction = await prisma.auction.findUnique({ where: { id: auctionId } });

    if (!auction) {
      notFound('Auction not found');
    }

    const existing = await prisma.auctionWatcher.findUnique({
      where: { auctionId_userId: { auctionId, userId } },
    });

    if (existing) {
      // Remove watch
      await prisma.auctionWatcher.delete({
        where: { id: existing.id },
      });
      await prisma.auction.update({
        where: { id: auctionId },
        data: { watcherCount: { decrement: 1 } },
      });
      return { watching: false };
    } else {
      // Add watch
      await prisma.auctionWatcher.create({
        data: { auctionId, userId },
      });
      await prisma.auction.update({
        where: { id: auctionId },
        data: { watcherCount: { increment: 1 } },
      });
      return { watching: true };
    }
  }

  async cancel(auctionId: string, userId: string) {
    const auction = await prisma.auction.findUnique({ where: { id: auctionId } });

    if (!auction) {
      notFound('Auction not found');
    }

    if (auction!.sellerId !== userId) {
      forbidden('Not authorized');
    }

    if (auction!.bidCount > 0) {
      badRequest('Cannot cancel auction with bids');
    }

    const updated = await prisma.auction.update({
      where: { id: auctionId },
      data: { status: 'CANCELLED' },
      include: {
        seller: {
          select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true, rating: true },
        },
      },
    });

    return this.formatAuction(updated);
  }

  async getMyAuctions(userId: string, role: 'selling' | 'bids' | 'watched') {
    if (role === 'selling') {
      const auctions = await prisma.auction.findMany({
        where: { sellerId: userId },
        include: {
          seller: {
            select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true, rating: true },
          },
          _count: { select: { bids: true, watchers: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
      return auctions.map((a) => this.formatAuction(a));
    }

    if (role === 'bids') {
      const bids = await prisma.bid.findMany({
        where: { bidderId: userId },
        include: {
          auction: {
            include: {
              seller: {
                select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true, rating: true },
              },
              _count: { select: { bids: true, watchers: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        distinct: ['auctionId'],
      });
      return bids.map((b) => ({
        ...this.formatAuction(b.auction),
        myBid: Number(b.amount),
        isWinning: b.isWinning,
      }));
    }

    if (role === 'watched') {
      const watched = await prisma.auctionWatcher.findMany({
        where: { userId },
        include: {
          auction: {
            include: {
              seller: {
                select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true, rating: true },
              },
              _count: { select: { bids: true, watchers: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
      return watched.map((w) => this.formatAuction(w.auction));
    }

    return [];
  }

  private formatAuction(auction: any) {
    const fees = calculateAuctionFees(Number(auction.currentBid) || Number(auction.startingPrice));

    return {
      id: auction.id,
      title: auction.title,
      description: auction.description,
      category: auction.category,
      images: auction.images,
      startingPrice: Number(auction.startingPrice),
      reservePrice: auction.reservePrice ? Number(auction.reservePrice) : null,
      buyNowPrice: auction.buyNowPrice ? Number(auction.buyNowPrice) : null,
      currentBid: Number(auction.currentBid),
      bidIncrement: Number(auction.bidIncrement),
      nextMinBid: getNextMinBid(Number(auction.currentBid) || Number(auction.startingPrice)),
      startTime: auction.startTime.toISOString(),
      endTime: auction.endTime.toISOString(),
      autoExtend: auction.autoExtend,
      status: auction.status,
      bidCount: auction.bidCount ?? auction._count?.bids ?? 0,
      watcherCount: auction.watcherCount ?? auction._count?.watchers ?? 0,
      viewCount: auction.viewCount,
      seller: auction.seller,
      winner: auction.winner || null,
      fees: {
        sellerFee: Number(auction.sellerFee),
        buyerFee: Number(auction.buyerFee),
        sellerReceives: fees.sellerReceives,
        buyerPays: fees.buyerPays,
      },
      createdAt: auction.createdAt.toISOString(),
      updatedAt: auction.updatedAt.toISOString(),
    };
  }
}
