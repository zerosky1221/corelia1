import { FastifyRequest, FastifyReply } from 'fastify';
import { ReviewsService } from './reviews.service.js';
import { success } from '../../utils/response.js';
import { createReviewSchema } from './reviews.schema.js';

export class ReviewsController {
  constructor(private reviewsService: ReviewsService) {}

  async createReview(request: FastifyRequest, reply: FastifyReply) {
    const user = (request as any).user;
    const params = request.params as { id: string };
    const input = createReviewSchema.parse(request.body);
    const review = await this.reviewsService.createReview(user.id, params.id, input);
    return reply.status(201).send(success(review));
  }
}
