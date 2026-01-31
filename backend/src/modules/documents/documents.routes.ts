import { FastifyInstance } from 'fastify';
import { DocumentsController } from './documents.controller.js';
import { DocumentsService } from './documents.service.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';

export async function documentsRoutes(fastify: FastifyInstance) {
  const documentsService = new DocumentsService();
  const documentsController = new DocumentsController(documentsService);

  // Upload document
  fastify.post('/', {
    preHandler: authMiddleware,
    schema: {
      description: 'Upload verification document',
      tags: ['documents'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['type', 'fileUrl'],
        properties: {
          type: {
            type: 'string',
            enum: ['passport', 'id_card', 'driver_license', 'utility_bill', 'bank_statement'],
          },
          fileUrl: { type: 'string' },
        },
      },
    },
    handler: documentsController.uploadDocument.bind(documentsController),
  });

  // Get my documents
  fastify.get('/my', {
    preHandler: authMiddleware,
    schema: {
      description: 'Get current user documents',
      tags: ['documents'],
      security: [{ bearerAuth: [] }],
    },
    handler: documentsController.getMyDocuments.bind(documentsController),
  });

  // Get document by ID
  fastify.get('/:id', {
    preHandler: authMiddleware,
    schema: {
      description: 'Get document by ID',
      tags: ['documents'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
    },
    handler: documentsController.getDocumentById.bind(documentsController),
  });

  // Admin: Get pending documents
  fastify.get('/pending', {
    preHandler: authMiddleware,
    schema: {
      description: 'Get all pending documents (admin)',
      tags: ['documents'],
      security: [{ bearerAuth: [] }],
    },
    handler: documentsController.getPendingDocuments.bind(documentsController),
  });

  // Admin: Approve document
  fastify.post('/:id/approve', {
    preHandler: authMiddleware,
    schema: {
      description: 'Approve document (admin)',
      tags: ['documents'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
    },
    handler: documentsController.approveDocument.bind(documentsController),
  });

  // Admin: Reject document
  fastify.post('/:id/reject', {
    preHandler: authMiddleware,
    schema: {
      description: 'Reject document (admin)',
      tags: ['documents'],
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
          notes: { type: 'string' },
        },
      },
    },
    handler: documentsController.rejectDocument.bind(documentsController),
  });
}
