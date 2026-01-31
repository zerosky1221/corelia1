import { FastifyInstance } from 'fastify';
import { UploadController } from './upload.controller.js';
import { UploadService } from './upload.service.js';

export async function uploadRoutes(fastify: FastifyInstance) {
  const uploadService = new UploadService();
  const uploadController = new UploadController(uploadService);

  // Upload file (no auth required for now to allow image uploads during auction/deal creation)
  fastify.post('/', {
    schema: {
      description: 'Upload image file',
      tags: ['upload'],
      consumes: ['multipart/form-data'],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                url: { type: 'string' },
              },
            },
          },
        },
      },
    },
    handler: uploadController.uploadFile.bind(uploadController),
  });
}
