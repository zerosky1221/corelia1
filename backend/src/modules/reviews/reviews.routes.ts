import { FastifyInstance } from 'fastify';
import { ReviewsController } from './reviews.controller.js';
import { ReviewsService } from './reviews.service.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';

export async function reviewsRoutes(fastify: FastifyInstance) {
  const reviewsService = new ReviewsService();
  const reviewsController = new ReviewsController(reviewsService);

  // Create review for deal
  fastify.post('/:id/review', {
    preHandler: authMiddleware,
    schema: {
      description: 'Leave review for completed deal',
      tags: ['reviews'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
      body: {
        type: 'object',
        required: ['rating'],
        properties: {
          rating: { type: 'integer', minimum: 1, maximum: 5 },
          comment: { type: 'string', maxLength: 500 },
        },
      },
    },
    handler: reviewsController.createReview.bind(reviewsController),
  });
}
