import { FastifyInstance } from 'fastify';
import { AuctionsController } from './auctions.controller.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';

export async function auctionsRoutes(fastify: FastifyInstance) {
  const controller = new AuctionsController();

  // Get my auctions must be before /:id route
  fastify.get('/my/:role', { preHandler: authMiddleware }, controller.getMyAuctions.bind(controller));

  // Public routes
  fastify.get('/', controller.getAll.bind(controller));
  fastify.get('/:id', controller.getById.bind(controller));

  // Protected routes
  fastify.post('/', { preHandler: authMiddleware }, controller.create.bind(controller));
  fastify.post('/:id/bid', { preHandler: authMiddleware }, controller.placeBid.bind(controller));
  fastify.post('/:id/buy-now', { preHandler: authMiddleware }, controller.buyNow.bind(controller));
  fastify.post('/:id/watch', { preHandler: authMiddleware }, controller.toggleWatch.bind(controller));
  fastify.post('/:id/cancel', { preHandler: authMiddleware }, controller.cancel.bind(controller));
}
