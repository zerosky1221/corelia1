import { FastifyInstance } from 'fastify';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';

export async function usersRoutes(fastify: FastifyInstance) {
  const usersService = new UsersService();
  const usersController = new UsersController(usersService);

  // Get current user
  fastify.get('/me', {
    preHandler: authMiddleware,
    schema: {
      description: 'Get current authenticated user',
      tags: ['users'],
      security: [{ bearerAuth: [] }],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              additionalProperties: true,
            },
          },
        },
      },
    },
    handler: usersController.getMe.bind(usersController),
  });

  // Get user by ID
  fastify.get('/:id', {
    preHandler: authMiddleware,
    schema: {
      description: 'Get user profile by ID',
      tags: ['users'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
    },
    handler: usersController.getUserById.bind(usersController),
  });

  // Get user assets
  fastify.get('/:id/assets', {
    preHandler: authMiddleware,
    schema: {
      description: 'Get user assets',
      tags: ['users'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
      querystring: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['ACTIVE', 'RESERVED', 'SOLD', 'CANCELLED'] },
          page: { type: 'string' },
          limit: { type: 'string' },
        },
      },
    },
    handler: usersController.getUserAssets.bind(usersController),
  });

  // Get user reviews
  fastify.get('/:id/reviews', {
    preHandler: authMiddleware,
    schema: {
      description: 'Get reviews for a user',
      tags: ['users'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'string' },
          limit: { type: 'string' },
        },
      },
    },
    handler: usersController.getUserReviews.bind(usersController),
  });

  // Update trust score
  fastify.post('/me/trust-score', {
    preHandler: authMiddleware,
    schema: {
      description: 'Recalculate trust score for current user',
      tags: ['users'],
      security: [{ bearerAuth: [] }],
    },
    handler: usersController.updateTrustScore.bind(usersController),
  });

  // Get trust score breakdown
  fastify.get('/me/trust-score', {
    preHandler: authMiddleware,
    schema: {
      description: 'Get trust score breakdown for current user',
      tags: ['users'],
      security: [{ bearerAuth: [] }],
    },
    handler: usersController.getTrustScoreBreakdown.bind(usersController),
  });

  // Update wallet
  fastify.put('/me/wallet', {
    preHandler: authMiddleware,
    schema: {
      description: 'Update wallet for current user',
      tags: ['users'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        properties: {
          walletAddress: { type: 'string', nullable: true },
          walletConnected: { type: 'boolean' },
        },
      },
    },
    handler: usersController.updateWallet.bind(usersController),
  });
}
