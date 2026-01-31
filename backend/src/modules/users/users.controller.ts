import { FastifyRequest, FastifyReply } from 'fastify';
import { UsersService } from './users.service.js';
import { success, paginated } from '../../utils/response.js';
import { userAssetsQuerySchema, userReviewsQuerySchema, updateWalletSchema } from './users.schema.js';

export class UsersController {
  constructor(private usersService: UsersService) {}

  async getMe(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const result = await this.usersService.getMe(user.id);
    return reply.send(success(result));
  }

  async getUserById(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    const user = await this.usersService.getUserById(params.id);
    return reply.send(success(user));
  }

  async getUserAssets(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    const query = userAssetsQuerySchema.parse(request.query);
    const result = await this.usersService.getUserAssets(params.id, query);
    return reply.send(paginated(result.items, result.total, result.pagination));
  }

  async getUserReviews(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    const query = userReviewsQuerySchema.parse(request.query);
    const result = await this.usersService.getUserReviews(params.id, query);
    return reply.send(paginated(result.items, result.total, result.pagination));
  }

  async updateTrustScore(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const result = await this.usersService.updateTrustScore(user.id);
    return reply.send(success(result));
  }

  async getTrustScoreBreakdown(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const breakdown = await this.usersService.getTrustScoreBreakdown(user.id);
    return reply.send(success(breakdown));
  }

  async updateWallet(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const input = updateWalletSchema.parse(request.body);
    const result = await this.usersService.updateWallet(user.id, input);
    return reply.send(success(result));
  }
}
