import { FastifyInstance } from 'fastify';
import { TransactionsController } from './transactions.controller.js';
import { TransactionsService } from './transactions.service.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';

export async function transactionsRoutes(fastify: FastifyInstance) {
  const transactionsService = new TransactionsService();
  const transactionsController = new TransactionsController(transactionsService);

  // Get user transactions
  fastify.get('/', {
    preHandler: authMiddleware,
    schema: {
      description: 'Get user transaction history',
      tags: ['transactions'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          type: {
            type: 'string',
            enum: [
              'DEPOSIT',
              'WITHDRAWAL',
              'ESCROW_HOLD',
              'ESCROW_RELEASE',
              'ESCROW_REFUND',
              'FEE',
            ],
          },
          page: { type: 'string' },
          limit: { type: 'string' },
        },
      },
    },
    handler: transactionsController.getTransactions.bind(transactionsController),
  });
}
