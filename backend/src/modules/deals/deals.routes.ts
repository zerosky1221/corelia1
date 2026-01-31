import { FastifyInstance } from 'fastify';
import { DealsController } from './deals.controller.js';
import { DealsService } from './deals.service.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';

export async function dealsRoutes(fastify: FastifyInstance) {
  const dealsService = new DealsService();
  const dealsController = new DealsController(dealsService);

  // Calculate fees (can work with or without auth for better UX)
  fastify.get('/calculate-fees', {
    schema: {
      description: 'Calculate fees for a deal',
      tags: ['deals'],
      querystring: {
        type: 'object',
        required: ['amount'],
        properties: {
          amount: { type: 'string' },
          useEscrow: { type: 'string' },
        },
      },
    },
    handler: dealsController.calculateFees.bind(dealsController),
  });

  // Get all deals
  fastify.get('/', {
    preHandler: authMiddleware,
    schema: {
      description: 'Get user deals',
      tags: ['deals'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          role: { type: 'string', enum: ['buyer', 'seller'] },
          status: {
            type: 'string',
            enum: [
              'PENDING_PAYMENT',
              'PAYMENT_HELD',
              'ASSET_TRANSFERRED',
              'CONFIRMED',
              'COMPLETED',
              'DISPUTED',
              'CANCELLED',
              'REFUNDED',
            ],
          },
          page: { type: 'string' },
          limit: { type: 'string' },
        },
      },
    },
    handler: dealsController.getDeals.bind(dealsController),
  });

  // Get deal by ID
  fastify.get('/:id', {
    preHandler: authMiddleware,
    schema: {
      description: 'Get deal details',
      tags: ['deals'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
    },
    handler: dealsController.getDealById.bind(dealsController),
  });

  // Create deal
  fastify.post('/', {
    preHandler: authMiddleware,
    schema: {
      description: 'Create new deal',
      tags: ['deals'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['price'],
        properties: {
          assetId: { type: 'string', format: 'uuid' },
          sellerId: { type: 'string', format: 'uuid' },
          counterpartyEmail: { type: 'string', format: 'email' },
          price: { type: 'number' },
          useEscrow: { type: 'boolean' },
          deliveryTerms: { type: 'string' },
          inspectionPeriod: { type: 'number' },
          role: { type: 'string', enum: ['buyer', 'seller'] },
          customAssetName: { type: 'string' },
          customAssetType: { type: 'string' },
          customDescription: { type: 'string' },
          customImages: { type: 'array', items: { type: 'string' } },
        },
      },
    },
    handler: dealsController.createDeal.bind(dealsController),
  });

  // Pay for deal
  fastify.post('/:id/pay', {
    preHandler: authMiddleware,
    schema: {
      description: 'Pay for deal (buyer only)',
      tags: ['deals'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
    },
    handler: dealsController.payDeal.bind(dealsController),
  });

  // Confirm asset transfer
  fastify.post('/:id/transfer', {
    preHandler: authMiddleware,
    schema: {
      description: 'Confirm asset transfer (seller only)',
      tags: ['deals'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
    },
    handler: dealsController.confirmTransfer.bind(dealsController),
  });

  // Confirm receipt
  fastify.post('/:id/confirm', {
    preHandler: authMiddleware,
    schema: {
      description: 'Confirm asset receipt (buyer only)',
      tags: ['deals'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
    },
    handler: dealsController.confirmReceipt.bind(dealsController),
  });

  // Cancel deal
  fastify.post('/:id/cancel', {
    preHandler: authMiddleware,
    schema: {
      description: 'Cancel deal',
      tags: ['deals'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
    },
    handler: dealsController.cancelDeal.bind(dealsController),
  });

  // Open dispute
  fastify.post('/:id/dispute', {
    preHandler: authMiddleware,
    schema: {
      description: 'Open dispute',
      tags: ['deals'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
      body: {
        type: 'object',
        required: ['reason'],
        properties: {
          reason: { type: 'string', minLength: 10, maxLength: 1000 },
        },
      },
    },
    handler: dealsController.openDispute.bind(dealsController),
  });

  // Accept deal (seller)
  fastify.post('/:id/accept', {
    preHandler: authMiddleware,
    schema: {
      description: 'Accept deal (seller only)',
      tags: ['deals'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
    },
    handler: dealsController.acceptDeal.bind(dealsController),
  });
}
