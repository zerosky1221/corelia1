import { FastifyRequest, FastifyReply } from 'fastify';
import { NotificationService } from '../../services/notification.service.js';

interface AuthenticatedRequest extends FastifyRequest {
  user: { id: string; telegramId: bigint };
}

export class NotificationsController {
  async getNotifications(request: FastifyRequest, reply: FastifyReply) {
    const { id: userId } = (request as AuthenticatedRequest).user;
    const query = request.query as {
      page?: string;
      limit?: string;
      unreadOnly?: string;
    };

    try {
      const result = await NotificationService.getUserNotifications(userId, {
        page: query.page ? parseInt(query.page) : 1,
        limit: query.limit ? parseInt(query.limit) : 20,
        unreadOnly: query.unreadOnly === 'true',
      });

      return reply.send({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error: any) {
      return reply.status(500).send({
        success: false,
        error: { message: error.message },
      });
    }
  }

  async getUnreadCount(request: FastifyRequest, reply: FastifyReply) {
    const { id: userId } = (request as AuthenticatedRequest).user;

    try {
      const count = await NotificationService.getUnreadCount(userId);

      return reply.send({
        success: true,
        data: { count },
      });
    } catch (error: any) {
      return reply.status(500).send({
        success: false,
        error: { message: error.message },
      });
    }
  }

  async markAsRead(request: FastifyRequest, reply: FastifyReply) {
    const { id: userId } = (request as AuthenticatedRequest).user;
    const { id: notificationId } = request.params as { id: string };

    try {
      await NotificationService.markAsRead(notificationId, userId);

      return reply.send({ success: true });
    } catch (error: any) {
      return reply.status(500).send({
        success: false,
        error: { message: error.message },
      });
    }
  }

  async markAllAsRead(request: FastifyRequest, reply: FastifyReply) {
    const { id: userId } = (request as AuthenticatedRequest).user;

    try {
      const result = await NotificationService.markAllAsRead(userId);

      return reply.send({
        success: true,
        data: { count: result.count },
      });
    } catch (error: any) {
      return reply.status(500).send({
        success: false,
        error: { message: error.message },
      });
    }
  }
}
