import { FastifyReply } from 'fastify';
import { TransactionsService } from './transactions.service.js';
import { paginated } from '../../utils/response.js';
import { AuthenticatedRequest } from '../../types/index.js';

export class TransactionsController {
  constructor(private transactionsService: TransactionsService) {}

  async getTransactions(
    request: AuthenticatedRequest & {
      Querystring: { type?: string; page?: string; limit?: string };
    },
    reply: FastifyReply
  ) {
    const result = await this.transactionsService.getTransactions(
      request.user.id,
      request.query
    );
    return reply.send(paginated(result.items, result.total, result.pagination));
  }
}
