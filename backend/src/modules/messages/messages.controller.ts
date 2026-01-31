import { FastifyRequest, FastifyReply } from 'fastify';
import { MessagesService } from './messages.service.js';
import { success, paginated } from '../../utils/response.js';
import { createMessageSchema, messagesQuerySchema } from './messages.schema.js';

export class MessagesController {
  constructor(private messagesService: MessagesService) {}

  async getMessages(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const params = request.params as { id: string };
    const query = messagesQuerySchema.parse(request.query);
    const result = await this.messagesService.getMessages(user.id, params.id, query);
    return reply.send(paginated(result.items, result.total, result.pagination));
  }

  async createMessage(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const params = request.params as { id: string };
    const input = createMessageSchema.parse(request.body);
    const message = await this.messagesService.createMessage(user.id, params.id, input);
    return reply.status(201).send(success(message));
  }
}
