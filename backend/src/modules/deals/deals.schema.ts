import { z } from 'zod';

export const dealStatusSchema = z.enum([
  'PENDING',
  'PENDING_PAYMENT',
  'AWAITING_SELLER',
  'AWAITING_PAYMENT',
  'IN_ESCROW',
  'PAYMENT_HELD',
  'SHIPPED',
  'DELIVERED',
  'ASSET_TRANSFERRED',
  'CONFIRMED',
  'COMPLETED',
  'DISPUTED',
  'CANCELLED',
  'REFUNDED',
]);

export const createDealSchema = z.object({
  // Asset from marketplace (optional)
  assetId: z.string().uuid().optional(),

  // Counterparty
  sellerId: z.string().uuid().optional(),
  counterpartyEmail: z.string().email().optional(),

  // Pricing
  price: z.number().positive(),
  useEscrow: z.boolean().optional().default(true),

  // Terms
  deliveryTerms: z.string().optional(),
  inspectionPeriod: z.number().int().min(1).max(30).optional().default(3),

  // Role
  role: z.enum(['buyer', 'seller']).optional().default('buyer'),

  // Custom asset fields (when not from marketplace)
  customAssetName: z.string().optional(),
  customAssetType: z.string().optional(),
  customDescription: z.string().optional(),
  customImages: z.array(z.string()).optional().default([]),
});

export const disputeDealSchema = z.object({
  reason: z.string().min(10).max(1000),
});

export const dealsQuerySchema = z.object({
  role: z.enum(['buyer', 'seller']).optional(),
  status: dealStatusSchema.optional(),
  page: z.string().optional().default('1'),
  limit: z.string().optional().default('20'),
});

export const calculateFeesQuerySchema = z.object({
  amount: z.string().transform((val) => parseFloat(val)),
  useEscrow: z.string().optional().transform((val) => val !== 'false'),
});

export type CreateDealInput = z.infer<typeof createDealSchema>;
export type DisputeDealInput = z.infer<typeof disputeDealSchema>;
export type DealsQuery = z.infer<typeof dealsQuerySchema>;
export type CalculateFeesQuery = z.infer<typeof calculateFeesQuerySchema>;
