import { Prisma, AssetCategory, AssetStatus } from '@prisma/client';
import { prisma } from '../../utils/db.js';
import { notFound, forbidden } from '../../middleware/error.middleware.js';
import { getPaginationParams, getOffset } from '../../utils/response.js';
import { generateAssetHash } from '../../utils/hash.js';
import { CreateAssetInput, UpdateAssetInput, AssetsQuery } from './assets.schema.js';

export class AssetsService {
  async getAssets(query: AssetsQuery) {
    const pagination = getPaginationParams(query);

    const where: Prisma.AssetWhereInput = {
      status: 'ACTIVE',
    };

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.category) {
      where.category = query.category as AssetCategory;
    }

    if (query.minPrice || query.maxPrice) {
      where.price = {};
      if (query.minPrice) {
        where.price.gte = parseFloat(query.minPrice);
      }
      if (query.maxPrice) {
        where.price.lte = parseFloat(query.maxPrice);
      }
    }

    const orderBy: Prisma.AssetOrderByWithRelationInput = {};
    switch (query.sort) {
      case 'price_asc':
        orderBy.price = 'asc';
        break;
      case 'price_desc':
        orderBy.price = 'desc';
        break;
      case 'date_asc':
        orderBy.createdAt = 'asc';
        break;
      case 'date_desc':
      default:
        orderBy.createdAt = 'desc';
    }

    const [assets, total] = await Promise.all([
      prisma.asset.findMany({
        where,
        include: {
          seller: {
            select: {
              id: true,
              username: true,
              firstName: true,
              avatarUrl: true,
              rating: true,
              dealsCompleted: true,
            },
          },
        },
        orderBy,
        skip: getOffset(pagination),
        take: pagination.limit,
      }),
      prisma.asset.count({ where }),
    ]);

    return {
      items: assets.map((a) => this.formatAsset(a)),
      total,
      pagination,
    };
  }

  async getAssetById(assetId: string) {
    const asset = await prisma.asset.findUnique({
      where: { id: assetId },
      include: {
        seller: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            rating: true,
            dealsCompleted: true,
          },
        },
      },
    });

    if (!asset) {
      notFound('Asset not found');
    }

    return this.formatAsset(asset!);
  }

  async createAsset(userId: string, input: CreateAssetInput) {
    const asset = await prisma.asset.create({
      data: {
        title: input.title,
        description: input.description,
        category: input.category as AssetCategory,
        price: input.price,
        images: input.images,
        metadata: (input.metadata || {}) as any,
        sellerId: userId,
      },
      include: {
        seller: true,
      },
    });

    // Generate blockchain hash
    const blockchainHash = generateAssetHash(asset);
    await prisma.asset.update({
      where: { id: asset.id },
      data: { blockchainHash },
    });

    return this.formatAsset({ ...asset, blockchainHash });
  }

  async updateAsset(userId: string, assetId: string, input: UpdateAssetInput) {
    const asset = await prisma.asset.findUnique({
      where: { id: assetId },
    });

    if (!asset) {
      notFound('Asset not found');
    }

    if (asset!.sellerId !== userId) {
      forbidden('You can only edit your own assets');
    }

    if (asset!.status === 'SOLD' || asset!.status === 'RESERVED') {
      forbidden('Cannot edit sold or reserved assets');
    }

    const updated = await prisma.asset.update({
      where: { id: assetId },
      data: {
        ...(input.title && { title: input.title }),
        ...(input.description && { description: input.description }),
        ...(input.category && { category: input.category as AssetCategory }),
        ...(input.price && { price: input.price }),
        ...(input.images && { images: input.images }),
        ...(input.metadata && { metadata: input.metadata as any }),
        ...(input.status && { status: input.status as AssetStatus }),
      },
      include: {
        seller: true,
      },
    });

    return this.formatAsset(updated);
  }

  async deleteAsset(userId: string, assetId: string) {
    const asset = await prisma.asset.findUnique({
      where: { id: assetId },
    });

    if (!asset) {
      notFound('Asset not found');
    }

    if (asset!.sellerId !== userId) {
      forbidden('You can only delete your own assets');
    }

    if (asset!.status === 'SOLD' || asset!.status === 'RESERVED') {
      forbidden('Cannot delete sold or reserved assets');
    }

    await prisma.asset.update({
      where: { id: assetId },
      data: { status: 'CANCELLED' },
    });

    return { deleted: true };
  }

  private formatAsset(asset: any) {
    return {
      id: asset.id,
      title: asset.title,
      description: asset.description,
      category: asset.category,
      price: asset.price.toString(),
      status: asset.status,
      images: asset.images,
      metadata: asset.metadata,
      blockchainHash: asset.blockchainHash,
      createdAt: asset.createdAt.toISOString(),
      updatedAt: asset.updatedAt.toISOString(),
      seller: asset.seller
        ? {
            id: asset.seller.id,
            username: asset.seller.username,
            firstName: asset.seller.firstName,
            lastName: asset.seller.lastName,
            avatarUrl: asset.seller.avatarUrl,
            rating: asset.seller.rating?.toString(),
            dealsCompleted: asset.seller.dealsCompleted,
          }
        : null,
    };
  }
}
