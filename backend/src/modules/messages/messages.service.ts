import { MessageType } from '@prisma/client';
import { prisma } from '../../utils/db.js';
import { notFound, forbidden } from '../../middleware/error.middleware.js';
import { getPaginationParams, getOffset } from '../../utils/response.js';
import { CreateMessageInput, MessagesQuery } from './messages.schema.js';

export class MessagesService {
  async getMessages(userId: string, dealId: string, query: MessagesQuery) {
    // Verify user is participant
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
    });

    if (!deal) {
      notFound('Deal not found');
    }

    if (deal!.buyerId !== userId && deal!.sellerId !== userId) {
      forbidden('You are not a participant of this deal');
    }

    const pagination = getPaginationParams(query, 50);

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where: { dealId },
        include: {
          sender: {
            select: {
              id: true,
              username: true,
              firstName: true,
              avatarUrl: true,
            },
          },
        },
        orderBy: { createdAt: 'asc' },
        skip: getOffset(pagination),
        take: pagination.limit,
      }),
      prisma.message.count({ where: { dealId } }),
    ]);

    return {
      items: messages.map((m) => ({
        id: m.id,
        message: m.message,
        type: m.type,
        attachments: m.attachments,
        createdAt: m.createdAt.toISOString(),
        sender: m.sender,
      })),
      total,
      pagination,
    };
  }

  async createMessage(userId: string, dealId: string, input: CreateMessageInput) {
    // Verify user is participant
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
    });

    if (!deal) {
      notFound('Deal not found');
    }

    if (deal!.buyerId !== userId && deal!.sellerId !== userId) {
      forbidden('You are not a participant of this deal');
    }

    // Check deal is not completed or cancelled
    const closedStatuses = ['COMPLETED', 'CANCELLED', 'REFUNDED'];
    if (closedStatuses.includes(deal!.status)) {
      forbidden('Cannot send messages to closed deals');
    }

    const message = await prisma.message.create({
      data: {
        dealId,
        senderId: userId,
        message: input.message,
        type: (input.type as MessageType) || 'TEXT',
        attachments: input.attachments || [],
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            firstName: true,
            avatarUrl: true,
          },
        },
      },
    });

    return {
      id: message.id,
      message: message.message,
      type: message.type,
      attachments: message.attachments,
      createdAt: message.createdAt.toISOString(),
      sender: message.sender,
    };
  }
}
