import { FastifyInstance } from 'fastify';
import { MessagesController } from './messages.controller.js';
import { MessagesService } from './messages.service.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';

export async function messagesRoutes(fastify: FastifyInstance) {
  const messagesService = new MessagesService();
  const messagesController = new MessagesController(messagesService);

  // Get deal messages
  fastify.get('/:id/messages', {
    preHandler: authMiddleware,
    schema: {
      description: 'Get deal messages',
      tags: ['messages'],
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
    handler: messagesController.getMessages.bind(messagesController),
  });

  // Send message
  fastify.post('/:id/messages', {
    preHandler: authMiddleware,
    schema: {
      description: 'Send message to deal chat',
      tags: ['messages'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
      body: {
        type: 'object',
        required: ['message'],
        properties: {
          message: { type: 'string', minLength: 1, maxLength: 2000 },
          type: { type: 'string', enum: ['TEXT', 'PROOF'] },
          attachments: { type: 'array', items: { type: 'string' } },
        },
      },
    },
    handler: messagesController.createMessage.bind(messagesController),
  });
}
