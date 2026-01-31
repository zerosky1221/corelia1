import { FastifyRequest, FastifyReply } from 'fastify';
import { AssetsService } from './assets.service.js';
import { success, paginated } from '../../utils/response.js';
import {
  createAssetSchema,
  updateAssetSchema,
  assetsQuerySchema,
} from './assets.schema.js';

export class AssetsController {
  constructor(private assetsService: AssetsService) {}

  async getAssets(request: FastifyRequest, reply: FastifyReply) {
    const query = assetsQuerySchema.parse(request.query);
    const result = await this.assetsService.getAssets(query);
    return reply.send(paginated(result.items, result.total, result.pagination));
  }

  async getAssetById(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    const asset = await this.assetsService.getAssetById(params.id);
    return reply.send(success(asset));
  }

  async createAsset(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const input = createAssetSchema.parse(request.body);
    const asset = await this.assetsService.createAsset(user.id, input);
    return reply.status(201).send(success(asset));
  }

  async updateAsset(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const params = request.params as { id: string };
    const input = updateAssetSchema.parse(request.body);
    const asset = await this.assetsService.updateAsset(user.id, params.id, input);
    return reply.send(success(asset));
  }

  async deleteAsset(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const params = request.params as { id: string };
    const result = await this.assetsService.deleteAsset(user.id, params.id);
    return reply.send(success(result));
  }
}
