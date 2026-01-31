import { z } from 'zod';

export const assetCategorySchema = z.enum([
  'ACCOUNT',
  'DOMAIN',
  'LICENSE',
  'NFT',
  'SOFTWARE',
  'OTHER',
]);

export const assetStatusSchema = z.enum([
  'ACTIVE',
  'RESERVED',
  'SOLD',
  'CANCELLED',
]);

const imageUrlSchema = z.string().refine(
  (val) => val.startsWith('/uploads/') || val.startsWith('http://') || val.startsWith('https://'),
  { message: 'Must be a valid image URL' }
);

export const createAssetSchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().min(10).max(2000),
  category: assetCategorySchema,
  price: z.number().positive(),
  images: z.array(imageUrlSchema).min(1).max(5),
  metadata: z.record(z.unknown()).optional(),
});

export const updateAssetSchema = z.object({
  title: z.string().min(3).max(100).optional(),
  description: z.string().min(10).max(2000).optional(),
  category: assetCategorySchema.optional(),
  price: z.number().positive().optional(),
  images: z.array(imageUrlSchema).min(1).max(5).optional(),
  metadata: z.record(z.unknown()).optional(),
  status: z.enum(['ACTIVE', 'CANCELLED']).optional(),
});

export const assetsQuerySchema = z.object({
  search: z.string().optional(),
  category: assetCategorySchema.optional(),
  minPrice: z.string().optional(),
  maxPrice: z.string().optional(),
  sort: z.enum(['price_asc', 'price_desc', 'date_asc', 'date_desc']).optional().default('date_desc'),
  page: z.string().optional().default('1'),
  limit: z.string().optional().default('20'),
});

export type CreateAssetInput = z.infer<typeof createAssetSchema>;
export type UpdateAssetInput = z.infer<typeof updateAssetSchema>;
export type AssetsQuery = z.infer<typeof assetsQuerySchema>;
