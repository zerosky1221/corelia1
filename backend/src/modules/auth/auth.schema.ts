import { z } from 'zod';

export const telegramAuthSchema = z.object({
  initData: z.string().min(1, 'Init data is required'),
});

export type TelegramAuthInput = z.infer<typeof telegramAuthSchema>;

export const authResponseSchema = z.object({
  token: z.string(),
  expiresAt: z.string().datetime(),
  user: z.object({
    id: z.string().uuid(),
    telegramId: z.string(),
    username: z.string().nullable(),
    firstName: z.string(),
    lastName: z.string().nullable(),
    avatarUrl: z.string().nullable(),
    balance: z.string(),
    frozenBalance: z.string(),
    rating: z.string(),
    dealsCompleted: z.number(),
  }),
});

export type AuthResponse = z.infer<typeof authResponseSchema>;
