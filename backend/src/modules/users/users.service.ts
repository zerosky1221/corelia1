import { prisma } from '../../utils/db.js';
import { notFound } from '../../middleware/error.middleware.js';
import { getPaginationParams, getOffset } from '../../utils/response.js';
import { UserMe, UserProfile, UserAssetsQuery, UserReviewsQuery, UpdateWalletInput } from './users.schema.js';
import { AssetStatus } from '@prisma/client';
import { calculateTrustScore, getVerificationLevel, getTrustScoreBreakdown } from '../../utils/trustScore.js';

export class UsersService {
  async getMe(userId: string): Promise<UserMe> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      notFound('User not found');
    }

    return {
      id: user!.id,
      telegramId: user!.telegramId.toString(),
      username: user!.username,
      firstName: user!.firstName,
      lastName: user!.lastName,
      avatarUrl: user!.avatarUrl,
      walletAddress: user!.walletAddress,
      walletConnected: user!.walletConnected,
      trustScore: user!.trustScore,
      verificationLevel: user!.verificationLevel,
      telegramVerified: user!.telegramVerified,
      identityVerified: user!.identityVerified,
      addressVerified: user!.addressVerified,
      bankLinked: user!.bankLinked,
      balance: user!.balance.toString(),
      frozenBalance: user!.frozenBalance.toString(),
      rating: user!.rating.toString(),
      dealsCompleted: user!.dealsCompleted,
      monthlyVolume: user!.monthlyVolume.toString(),
      totalVolume: user!.totalVolume.toString(),
      createdAt: user!.createdAt.toISOString(),
    };
  }

  async getUserById(userId: string): Promise<UserProfile> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      notFound('User not found');
    }

    return {
      id: user!.id,
      telegramId: user!.telegramId.toString(),
      username: user!.username,
      firstName: user!.firstName,
      lastName: user!.lastName,
      avatarUrl: user!.avatarUrl,
      walletAddress: user!.walletAddress,
      walletConnected: user!.walletConnected,
      trustScore: user!.trustScore,
      verificationLevel: user!.verificationLevel,
      telegramVerified: user!.telegramVerified,
      identityVerified: user!.identityVerified,
      addressVerified: user!.addressVerified,
      bankLinked: user!.bankLinked,
      rating: user!.rating.toString(),
      dealsCompleted: user!.dealsCompleted,
      monthlyVolume: user!.monthlyVolume.toString(),
      totalVolume: user!.totalVolume.toString(),
      createdAt: user!.createdAt.toISOString(),
    };
  }

  async updateTrustScore(userId: string): Promise<UserMe> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      notFound('User not found');
    }

    const trustScore = calculateTrustScore({
      walletConnected: user!.walletConnected,
      telegramVerified: user!.telegramVerified,
      identityVerified: user!.identityVerified,
      addressVerified: user!.addressVerified,
      bankLinked: user!.bankLinked,
      dealsCompleted: user!.dealsCompleted,
      rating: Number(user!.rating),
    });

    const verificationLevel = getVerificationLevel(trustScore);

    await prisma.user.update({
      where: { id: userId },
      data: { trustScore, verificationLevel },
    });

    return this.getMe(userId);
  }

  async getTrustScoreBreakdown(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      notFound('User not found');
    }

    return getTrustScoreBreakdown({
      walletConnected: user!.walletConnected,
      telegramVerified: user!.telegramVerified,
      identityVerified: user!.identityVerified,
      addressVerified: user!.addressVerified,
      bankLinked: user!.bankLinked,
      dealsCompleted: user!.dealsCompleted,
      rating: Number(user!.rating),
    });
  }

  async updateWallet(userId: string, input: UpdateWalletInput): Promise<UserMe> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      notFound('User not found');
    }

    await prisma.user.update({
      where: { id: userId },
      data: {
        walletAddress: input.walletAddress ?? null,
        walletConnected: input.walletConnected ?? false,
      },
    });

    // Recalculate trust score after wallet update
    return this.updateTrustScore(userId);
  }

  async getUserAssets(userId: string, query: UserAssetsQuery) {
    const pagination = getPaginationParams(query);

    const where = {
      sellerId: userId,
      ...(query.status && { status: query.status as AssetStatus }),
    };

    const [assets, total] = await Promise.all([
      prisma.asset.findMany({
        where,
        include: { seller: true },
        orderBy: { createdAt: 'desc' },
        skip: getOffset(pagination),
        take: pagination.limit,
      }),
      prisma.asset.count({ where }),
    ]);

    return {
      items: assets.map((a) => ({
        id: a.id,
        title: a.title,
        description: a.description,
        category: a.category,
        price: a.price.toString(),
        status: a.status,
        images: a.images,
        createdAt: a.createdAt.toISOString(),
      })),
      total,
      pagination,
    };
  }

  async getUserReviews(userId: string, query: UserReviewsQuery) {
    const pagination = getPaginationParams(query);

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: { reviewedId: userId },
        include: {
          reviewer: true,
          deal: {
            include: { asset: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: getOffset(pagination),
        take: pagination.limit,
      }),
      prisma.review.count({ where: { reviewedId: userId } }),
    ]);

    return {
      items: reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt.toISOString(),
        reviewer: {
          id: r.reviewer.id,
          username: r.reviewer.username,
          firstName: r.reviewer.firstName,
          avatarUrl: r.reviewer.avatarUrl,
        },
        deal: {
          id: r.deal.id,
          asset: r.deal.asset ? {
            id: r.deal.asset.id,
            title: r.deal.asset.title,
          } : null,
        },
      })),
      total,
      pagination,
    };
  }
}
