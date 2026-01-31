import { FastifyRequest, FastifyReply } from 'fastify';
import { DocumentsService } from './documents.service.js';
import { success } from '../../utils/response.js';
import { uploadDocumentSchema, rejectDocumentSchema } from './documents.schema.js';

export class DocumentsController {
  constructor(private documentsService: DocumentsService) {}

  async uploadDocument(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const input = uploadDocumentSchema.parse(request.body);
    const document = await this.documentsService.uploadDocument(user.id, input);
    return reply.status(201).send(success(document));
  }

  async getMyDocuments(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const documents = await this.documentsService.getMyDocuments(user.id);
    return reply.send(success(documents));
  }

  async getDocumentById(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    const document = await this.documentsService.getDocumentById(params.id);
    return reply.send(success(document));
  }

  async approveDocument(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    const document = await this.documentsService.approveDocument(params.id);
    return reply.send(success(document));
  }

  async rejectDocument(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    const input = rejectDocumentSchema.parse(request.body);
    const document = await this.documentsService.rejectDocument(params.id, input.notes);
    return reply.send(success(document));
  }

  async getPendingDocuments(request: FastifyRequest, reply: FastifyReply) {
    const documents = await this.documentsService.getPendingDocuments();
    return reply.send(success(documents));
  }
}
