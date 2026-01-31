import { FastifyInstance } from 'fastify';
import { AssetsController } from './assets.controller.js';
import { AssetsService } from './assets.service.js';
import { authMiddleware, optionalAuthMiddleware } from '../../middleware/auth.middleware.js';

export async function assetsRoutes(fastify: FastifyInstance) {
  const assetsService = new AssetsService();
  const assetsController = new AssetsController(assetsService);

  // Get all assets (marketplace)
  fastify.get('/', {
    preHandler: optionalAuthMiddleware,
    schema: {
      description: 'Get marketplace assets',
      tags: ['assets'],
      querystring: {
        type: 'object',
        properties: {
          search: { type: 'string' },
          category: {
            type: 'string',
            enum: ['ACCOUNT', 'DOMAIN', 'LICENSE', 'NFT', 'SOFTWARE', 'OTHER'],
          },
          minPrice: { type: 'string' },
          maxPrice: { type: 'string' },
          sort: {
            type: 'string',
            enum: ['price_asc', 'price_desc', 'date_asc', 'date_desc'],
          },
          page: { type: 'string' },
          limit: { type: 'string' },
        },
      },
    },
    handler: assetsController.getAssets.bind(assetsController),
  });

  // Get asset by ID
  fastify.get('/:id', {
    preHandler: optionalAuthMiddleware,
    schema: {
      description: 'Get asset details',
      tags: ['assets'],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
    },
    handler: assetsController.getAssetById.bind(assetsController),
  });

  // Create asset
  fastify.post('/', {
    preHandler: authMiddleware,
    schema: {
      description: 'Create new asset',
      tags: ['assets'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['title', 'description', 'category', 'price', 'images'],
        properties: {
          title: { type: 'string', minLength: 3, maxLength: 100 },
          description: { type: 'string', minLength: 10, maxLength: 2000 },
          category: {
            type: 'string',
            enum: ['ACCOUNT', 'DOMAIN', 'LICENSE', 'NFT', 'SOFTWARE', 'OTHER'],
          },
          price: { type: 'number', minimum: 0 },
          images: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 5 },
          metadata: { type: 'object' },
        },
      },
    },
    handler: assetsController.createAsset.bind(assetsController),
  });

  // Update asset
  fastify.put('/:id', {
    preHandler: authMiddleware,
    schema: {
      description: 'Update asset',
      tags: ['assets'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
      body: {
        type: 'object',
        properties: {
          title: { type: 'string', minLength: 3, maxLength: 100 },
          description: { type: 'string', minLength: 10, maxLength: 2000 },
          category: {
            type: 'string',
            enum: ['ACCOUNT', 'DOMAIN', 'LICENSE', 'NFT', 'SOFTWARE', 'OTHER'],
          },
          price: { type: 'number', minimum: 0 },
          images: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 5 },
          metadata: { type: 'object' },
          status: { type: 'string', enum: ['ACTIVE', 'CANCELLED'] },
        },
      },
    },
    handler: assetsController.updateAsset.bind(assetsController),
  });

  // Delete asset
  fastify.delete('/:id', {
    preHandler: authMiddleware,
    schema: {
      description: 'Delete asset',
      tags: ['assets'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
    },
    handler: assetsController.deleteAsset.bind(assetsController),
  });
}
