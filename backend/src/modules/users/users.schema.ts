import { z } from 'zod';

export const userProfileSchema = z.object({
  id: z.string().uuid(),
  telegramId: z.string(),
  username: z.string().nullable(),
  firstName: z.string(),
  lastName: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  walletAddress: z.string().nullable(),
  walletConnected: z.boolean(),
  trustScore: z.number(),
  verificationLevel: z.number(),
  telegramVerified: z.boolean(),
  identityVerified: z.boolean(),
  addressVerified: z.boolean(),
  bankLinked: z.boolean(),
  rating: z.string(),
  dealsCompleted: z.number(),
  monthlyVolume: z.string(),
  totalVolume: z.string(),
  createdAt: z.string().datetime(),
});

export const userMeSchema = userProfileSchema.extend({
  balance: z.string(),
  frozenBalance: z.string(),
});

export type UserProfile = z.infer<typeof userProfileSchema>;
export type UserMe = z.infer<typeof userMeSchema>;

export const userAssetsQuerySchema = z.object({
  status: z.enum(['ACTIVE', 'RESERVED', 'SOLD', 'CANCELLED']).optional(),
  page: z.string().optional().default('1'),
  limit: z.string().optional().default('20'),
});

export type UserAssetsQuery = z.infer<typeof userAssetsQuerySchema>;

export const userReviewsQuerySchema = z.object({
  page: z.string().optional().default('1'),
  limit: z.string().optional().default('20'),
});

export type UserReviewsQuery = z.infer<typeof userReviewsQuerySchema>;

export const updateWalletSchema = z.object({
  walletAddress: z.string().nullable().optional(),
  walletConnected: z.boolean().optional(),
});

export type UpdateWalletInput = z.infer<typeof updateWalletSchema>;
