import { prisma } from '../utils/db.js';
import { NOTIFICATION_TYPES } from '../config/constants.js';
import {
  sendNotification,
  notifyDealCreated,
  notifyPaymentReceived,
  notifyAssetTransferred,
  notifyDealCompleted,
  notifyDealCancelled,
  notifyDisputeOpened,
  notifyNewMessage,
  notifyAuctionOutbid,
  notifyAuctionWon,
  notifyAuctionEnding,
  notifyAuctionSold,
  notifyNewReview,
} from '../lib/telegram.js';

interface CreateNotificationInput {
  userId: string;
  type: string;
  title: string;
  message: string;
  actionUrl?: string;
  actionText?: string;
  referenceType?: string;
  referenceId?: string;
  data?: Record<string, any>;
  imageUrl?: string;
}

export class NotificationService {
  // ═══════════════════════════════════════════════════════════════════
  // CRUD OPERATIONS
  // ═══════════════════════════════════════════════════════════════════

  static async create(input: CreateNotificationInput) {
    const notification = await prisma.notification.create({
      data: {
        userId: input.userId,
        type: input.type,
        title: input.title,
        message: input.message,
        actionUrl: input.actionUrl,
        actionText: input.actionText,
        referenceType: input.referenceType,
        referenceId: input.referenceId,
        data: input.data,
        imageUrl: input.imageUrl,
      },
    });

    // Send Telegram notification
    const user = await prisma.user.findUnique({
      where: { id: input.userId },
      select: { telegramId: true },
    });

    if (user?.telegramId) {
      await sendNotification(
        user.telegramId.toString(),
        `*${input.title}*\n\n${input.message}`,
        {
          buttons: input.actionUrl
            ? [[{ text: input.actionText || 'View', url: input.actionUrl }]]
            : undefined,
        }
      );
    }

    return notification;
  }

  static async getUserNotifications(
    userId: string,
    options: { page?: number; limit?: number; unreadOnly?: boolean } = {}
  ) {
    const { page = 1, limit = 20, unreadOnly = false } = options;

    const where = {
      userId,
      ...(unreadOnly ? { read: false } : {}),
    };

    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.notification.count({ where }),
    ]);

    return {
      data: notifications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getUnreadCount(userId: string) {
    return prisma.notification.count({
      where: { userId, read: false },
    });
  }

  static async markAsRead(notificationId: string, userId: string) {
    return prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { read: true, readAt: new Date() },
    });
  }

  static async markAllAsRead(userId: string) {
    return prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true, readAt: new Date() },
    });
  }

  // ═══════════════════════════════════════════════════════════════════
  // DEAL NOTIFICATIONS
  // ═══════════════════════════════════════════════════════════════════

  static async notifyDealCreated(deal: any, recipientId: string) {
    const assetTitle = deal.asset?.title || deal.customAssetName || 'Custom Asset';
    const amount = Number(deal.amount);

    await this.create({
      userId: recipientId,
      type: NOTIFICATION_TYPES.DEAL_CREATED,
      title: 'New Deal Created',
      message: `A new deal for "${assetTitle}" ($${amount.toLocaleString()}) has been created.`,
      actionUrl: `/deal/${deal.id}`,
      actionText: 'View Deal',
      referenceType: 'deal',
      referenceId: deal.id,
    });

    // Send Telegram notification
    const user = await prisma.user.findUnique({
      where: { id: recipientId },
      select: { telegramId: true },
    });

    if (user?.telegramId) {
      await notifyDealCreated(user.telegramId.toString(), deal.id, assetTitle, amount);
    }
  }

  static async notifyPaymentReceived(deal: any) {
    if (!deal.sellerId) return;

    const amount = Number(deal.amount);

    await this.create({
      userId: deal.sellerId,
      type: NOTIFICATION_TYPES.DEAL_PAID,
      title: 'Payment Received',
      message: `Payment of $${amount.toLocaleString()} has been received and is in escrow.`,
      actionUrl: `/deal/${deal.id}`,
      actionText: 'View Deal',
      referenceType: 'deal',
      referenceId: deal.id,
    });

    const seller = await prisma.user.findUnique({
      where: { id: deal.sellerId },
      select: { telegramId: true },
    });

    if (seller?.telegramId) {
      await notifyPaymentReceived(seller.telegramId.toString(), deal.id, amount);
    }
  }

  static async notifyAssetTransferred(deal: any) {
    const assetTitle = deal.asset?.title || deal.customAssetName || 'Asset';

    await this.create({
      userId: deal.buyerId,
      type: NOTIFICATION_TYPES.DEAL_SHIPPED,
      title: 'Asset Transferred',
      message: `The seller has transferred "${assetTitle}". Please confirm receipt.`,
      actionUrl: `/deal/${deal.id}`,
      actionText: 'Confirm Receipt',
      referenceType: 'deal',
      referenceId: deal.id,
    });

    const buyer = await prisma.user.findUnique({
      where: { id: deal.buyerId },
      select: { telegramId: true },
    });

    if (buyer?.telegramId) {
      await notifyAssetTransferred(buyer.telegramId.toString(), deal.id, assetTitle);
    }
  }

  static async notifyDealCompleted(deal: any) {
    const amount = Number(deal.amount);
    const userIds = [deal.buyerId, deal.sellerId].filter(Boolean);

    for (const userId of userIds) {
      await this.create({
        userId,
        type: NOTIFICATION_TYPES.DEAL_COMPLETED,
        title: 'Deal Completed',
        message: `Your deal for $${amount.toLocaleString()} has been completed successfully!`,
        actionUrl: `/deal/${deal.id}`,
        actionText: 'Leave Review',
        referenceType: 'deal',
        referenceId: deal.id,
      });

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { telegramId: true },
      });

      if (user?.telegramId) {
        await notifyDealCompleted(user.telegramId.toString(), deal.id, amount);
      }
    }
  }

  static async notifyDealCancelled(deal: any, cancelledByUserId: string, reason?: string) {
    const recipientId = deal.buyerId === cancelledByUserId ? deal.sellerId : deal.buyerId;
    if (!recipientId) return;

    await this.create({
      userId: recipientId,
      type: NOTIFICATION_TYPES.DEAL_CANCELLED,
      title: 'Deal Cancelled',
      message: reason ? `The deal has been cancelled. Reason: ${reason}` : 'The deal has been cancelled.',
      actionUrl: `/deal/${deal.id}`,
      actionText: 'View Details',
      referenceType: 'deal',
      referenceId: deal.id,
    });

    const user = await prisma.user.findUnique({
      where: { id: recipientId },
      select: { telegramId: true },
    });

    if (user?.telegramId) {
      await notifyDealCancelled(user.telegramId.toString(), deal.id, reason);
    }
  }

  static async notifyDisputeOpened(deal: any, openedByUserId: string, reason: string) {
    const recipientId = deal.buyerId === openedByUserId ? deal.sellerId : deal.buyerId;
    if (!recipientId) return;

    await this.create({
      userId: recipientId,
      type: NOTIFICATION_TYPES.DEAL_DISPUTED,
      title: 'Dispute Opened',
      message: `A dispute has been opened on your deal. Reason: ${reason}`,
      actionUrl: `/deal/${deal.id}`,
      actionText: 'View Dispute',
      referenceType: 'deal',
      referenceId: deal.id,
    });

    const user = await prisma.user.findUnique({
      where: { id: recipientId },
      select: { telegramId: true },
    });

    if (user?.telegramId) {
      await notifyDisputeOpened(user.telegramId.toString(), deal.id, reason);
    }
  }

  static async notifyNewMessage(deal: any, senderId: string, senderName: string) {
    const recipientId = deal.buyerId === senderId ? deal.sellerId : deal.buyerId;
    if (!recipientId) return;

    await this.create({
      userId: recipientId,
      type: NOTIFICATION_TYPES.NEW_MESSAGE,
      title: 'New Message',
      message: `${senderName} sent you a message.`,
      actionUrl: `/deal/${deal.id}`,
      actionText: 'View Message',
      referenceType: 'deal',
      referenceId: deal.id,
    });

    const user = await prisma.user.findUnique({
      where: { id: recipientId },
      select: { telegramId: true },
    });

    if (user?.telegramId) {
      await notifyNewMessage(user.telegramId.toString(), deal.id, senderName);
    }
  }

  // ═══════════════════════════════════════════════════════════════════
  // AUCTION NOTIFICATIONS
  // ═══════════════════════════════════════════════════════════════════

  static async notifyAuctionOutbid(auction: any, outbidUserId: string, newBidAmount: number) {
    await this.create({
      userId: outbidUserId,
      type: NOTIFICATION_TYPES.AUCTION_OUTBID,
      title: 'You\'ve Been Outbid!',
      message: `Someone placed a higher bid of $${newBidAmount.toLocaleString()} on "${auction.title}".`,
      actionUrl: `/auctions/${auction.id}`,
      actionText: 'Place Bid',
      referenceType: 'auction',
      referenceId: auction.id,
    });

    const user = await prisma.user.findUnique({
      where: { id: outbidUserId },
      select: { telegramId: true },
    });

    if (user?.telegramId) {
      await notifyAuctionOutbid(user.telegramId.toString(), auction.id, auction.title, newBidAmount);
    }
  }

  static async notifyAuctionWon(auction: any, winnerId: string, winningBid: number) {
    await this.create({
      userId: winnerId,
      type: NOTIFICATION_TYPES.AUCTION_WON,
      title: 'Congratulations! You Won!',
      message: `You won the auction for "${auction.title}" with a bid of $${winningBid.toLocaleString()}.`,
      actionUrl: `/auctions/${auction.id}`,
      actionText: 'Complete Purchase',
      referenceType: 'auction',
      referenceId: auction.id,
    });

    const user = await prisma.user.findUnique({
      where: { id: winnerId },
      select: { telegramId: true },
    });

    if (user?.telegramId) {
      await notifyAuctionWon(user.telegramId.toString(), auction.id, auction.title, winningBid);
    }
  }

  static async notifyAuctionEnding(auction: any, watcherIds: string[], minutesLeft: number) {
    for (const userId of watcherIds) {
      await this.create({
        userId,
        type: NOTIFICATION_TYPES.AUCTION_ENDING_SOON,
        title: 'Auction Ending Soon!',
        message: `"${auction.title}" ends in ${minutesLeft} minutes!`,
        actionUrl: `/auctions/${auction.id}`,
        actionText: 'View Auction',
        referenceType: 'auction',
        referenceId: auction.id,
      });

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { telegramId: true },
      });

      if (user?.telegramId) {
        await notifyAuctionEnding(user.telegramId.toString(), auction.id, auction.title, minutesLeft);
      }
    }
  }

  static async notifyAuctionSold(auction: any) {
    const finalPrice = Number(auction.currentBid);

    await this.create({
      userId: auction.sellerId,
      type: NOTIFICATION_TYPES.AUCTION_ENDED,
      title: 'Auction Sold!',
      message: `Your auction "${auction.title}" sold for $${finalPrice.toLocaleString()}.`,
      actionUrl: `/auctions/${auction.id}`,
      actionText: 'View Details',
      referenceType: 'auction',
      referenceId: auction.id,
    });

    const seller = await prisma.user.findUnique({
      where: { id: auction.sellerId },
      select: { telegramId: true },
    });

    if (seller?.telegramId) {
      await notifyAuctionSold(seller.telegramId.toString(), auction.id, auction.title, finalPrice);
    }
  }

  // ═══════════════════════════════════════════════════════════════════
  // REVIEW NOTIFICATIONS
  // ═══════════════════════════════════════════════════════════════════

  static async notifyNewReview(review: any, targetUserId: string, reviewerName: string) {
    await this.create({
      userId: targetUserId,
      type: NOTIFICATION_TYPES.NEW_REVIEW,
      title: 'New Review',
      message: `${reviewerName} left you a ${review.rating}-star review.`,
      actionUrl: `/profile`,
      actionText: 'View Profile',
      referenceType: 'review',
      referenceId: review.id,
    });

    const user = await prisma.user.findUnique({
      where: { id: targetUserId },
      select: { telegramId: true },
    });

    if (user?.telegramId) {
      await notifyNewReview(user.telegramId.toString(), review.rating, reviewerName);
    }
  }
}
