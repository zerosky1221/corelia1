import { FastifyRequest, FastifyReply } from 'fastify';
import { AuctionsService, CreateAuctionInput, PlaceBidInput } from './auctions.service.js';
import { success, paginated } from '../../utils/response.js';

export class AuctionsController {
  private auctionsService: AuctionsService;

  constructor(auctionsService?: AuctionsService) {
    this.auctionsService = auctionsService || new AuctionsService();
  }

  async create(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const body = request.body as CreateAuctionInput;
    const auction = await this.auctionsService.create(user.id, body);
    return reply.send(success(auction));
  }

  async getAll(request: FastifyRequest, reply: FastifyReply) {
    const query = (request.query || {}) as { category?: string; status?: string; page?: string; limit?: string };
    const result = await this.auctionsService.getAll(query);
    return reply.send(paginated(result.items, result.total, result.pagination));
  }

  async getById(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const params = request.params as { id: string };
    const auction = await this.auctionsService.getById(params.id, user?.id);
    return reply.send(success(auction));
  }

  async placeBid(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const params = request.params as { id: string };
    const body = request.body as PlaceBidInput;
    const result = await this.auctionsService.placeBid(params.id, user.id, body);
    return reply.send(success(result));
  }

  async buyNow(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const params = request.params as { id: string };
    const auction = await this.auctionsService.buyNow(params.id, user.id);
    return reply.send(success(auction));
  }

  async toggleWatch(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const params = request.params as { id: string };
    const result = await this.auctionsService.toggleWatch(params.id, user.id);
    return reply.send(success(result));
  }

  async cancel(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const params = request.params as { id: string };
    const auction = await this.auctionsService.cancel(params.id, user.id);
    return reply.send(success(auction));
  }

  async getMyAuctions(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const params = request.params as { role: 'selling' | 'bids' | 'watched' };
    const auctions = await this.auctionsService.getMyAuctions(user.id, params.role);
    return reply.send(success(auctions));
  }
}
