import { FastifyRequest, FastifyReply } from 'fastify';
import { UploadService } from './upload.service.js';
import { success } from '../../utils/response.js';
import { AppError, ErrorCodes } from '../../middleware/error.middleware.js';

export class UploadController {
  constructor(private uploadService: UploadService) {}

  async uploadFile(request: FastifyRequest, reply: FastifyReply) {
    const file = await request.file();

    if (!file) {
      throw new AppError(ErrorCodes.VALIDATION_ERROR, 'No file provided', 400);
    }

    const result = await this.uploadService.uploadFile(file);
    return reply.send(success(result));
  }
}
