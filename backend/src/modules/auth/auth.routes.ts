import { FastifyInstance } from 'fastify';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

export async function authRoutes(fastify: FastifyInstance) {
  const authService = new AuthService(fastify);
  const authController = new AuthController(authService);

  fastify.post('/telegram', {
    schema: {
      description: 'Authenticate with Telegram initData',
      tags: ['auth'],
      body: {
        type: 'object',
        required: ['initData'],
        properties: {
          initData: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                token: { type: 'string' },
                expiresAt: { type: 'string' },
                user: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    telegramId: { type: 'string' },
                    username: { type: ['string', 'null'] },
                    firstName: { type: 'string' },
                    lastName: { type: ['string', 'null'] },
                    avatarUrl: { type: ['string', 'null'] },
                    balance: { type: 'string' },
                    frozenBalance: { type: 'string' },
                    rating: { type: 'string' },
                    dealsCompleted: { type: 'number' },
                  },
                },
              },
            },
          },
        },
      },
    },
    handler: authController.telegramAuth.bind(authController),
  });
}
