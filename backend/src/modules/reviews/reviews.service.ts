import { Decimal } from '@prisma/client/runtime/library';
import { prisma } from '../../utils/db.js';
import { notFound, forbidden, invalidStatus } from '../../middleware/error.middleware.js';
import { CreateReviewInput } from './reviews.schema.js';

export class ReviewsService {
  async createReview(userId: string, dealId: string, input: CreateReviewInput) {
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
      include: { review: true },
    });

    if (!deal) {
      notFound('Deal not found');
    }

    if (deal!.status !== 'COMPLETED') {
      invalidStatus('Can only review completed deals');
    }

    if (deal!.buyerId !== userId) {
      forbidden('Only the buyer can leave a review');
    }

    if (deal!.review) {
      forbidden('Review already exists for this deal');
    }

    const review = await prisma.$transaction(async (tx) => {
      // Create review
      const newReview = await tx.review.create({
        data: {
          dealId,
          reviewerId: userId,
          reviewedId: deal!.sellerId,
          rating: input.rating,
          comment: input.comment,
        },
        include: {
          reviewer: true,
          deal: {
            include: { asset: true },
          },
        },
      });

      // Update seller rating (average of all ratings)
      const allReviews = await tx.review.findMany({
        where: { reviewedId: deal!.sellerId },
        select: { rating: true },
      });

      const avgRating =
        allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

      await tx.user.update({
        where: { id: deal!.sellerId },
        data: { rating: new Decimal(avgRating.toFixed(1)) },
      });

      return newReview;
    });

    return {
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt.toISOString(),
      reviewer: {
        id: review.reviewer.id,
        username: review.reviewer.username,
        firstName: review.reviewer.firstName,
        avatarUrl: review.reviewer.avatarUrl,
      },
    };
  }
}
