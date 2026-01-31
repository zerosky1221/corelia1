import { FastifyRequest, FastifyReply } from 'fastify';
import { DealsService } from './deals.service.js';
import { success, paginated } from '../../utils/response.js';
import {
  createDealSchema,
  disputeDealSchema,
  dealsQuerySchema,
  calculateFeesQuerySchema,
} from './deals.schema.js';

export class DealsController {
  constructor(private dealsService: DealsService) {}

  async getDeals(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const query = dealsQuerySchema.parse(request.query);
    const result = await this.dealsService.getDeals(user.id, query);
    return reply.send(paginated(result.items, result.total, result.pagination));
  }

  async getDealById(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const params = request.params as { id: string };
    const deal = await this.dealsService.getDealById(user.id, params.id);
    return reply.send(success(deal));
  }

  async createDeal(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const input = createDealSchema.parse(request.body);
    const deal = await this.dealsService.createDeal(user.id, input);
    return reply.status(201).send(success(deal));
  }

  async payDeal(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const params = request.params as { id: string };
    const deal = await this.dealsService.payDeal(user.id, params.id);
    return reply.send(success(deal));
  }

  async confirmTransfer(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const params = request.params as { id: string };
    const deal = await this.dealsService.confirmTransfer(user.id, params.id);
    return reply.send(success(deal));
  }

  async confirmReceipt(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const params = request.params as { id: string };
    const deal = await this.dealsService.confirmReceipt(user.id, params.id);
    return reply.send(success(deal));
  }

  async cancelDeal(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const params = request.params as { id: string };
    const deal = await this.dealsService.cancelDeal(user.id, params.id);
    return reply.send(success(deal));
  }

  async openDispute(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const params = request.params as { id: string };
    const input = disputeDealSchema.parse(request.body);
    const deal = await this.dealsService.openDispute(user.id, params.id, input);
    return reply.send(success(deal));
  }

  async calculateFees(request: FastifyRequest, reply: FastifyReply) {
    const query = calculateFeesQuerySchema.parse(request.query);
    const userId = (request as any).user?.id || null;
    const fees = await this.dealsService.calculateFeesForUser(userId, query.amount, query.useEscrow);
    return reply.send(success(fees));
  }

  async acceptDeal(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const params = request.params as { id: string };
    const deal = await this.dealsService.acceptDeal(user.id, params.id);
    return reply.send(success(deal));
  }
}
