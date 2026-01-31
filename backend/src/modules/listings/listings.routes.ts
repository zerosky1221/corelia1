import { FastifyInstance } from 'fastify';
import { prisma } from '../../utils/db.js';
import { success } from '../../utils/response.js';

export async function listingsRoutes(fastify: FastifyInstance) {
  // Get all public listings (assets + open deals)
  fastify.get('/', {
    schema: {
      description: 'Get all public listings (assets and open deals)',
      tags: ['listings'],
      querystring: {
        type: 'object',
        properties: {
          search: { type: 'string' },
          category: { type: 'string' },
          type: { type: 'string', enum: ['all', 'asset', 'deal'] },
          page: { type: 'string' },
          limit: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      const query = request.query as {
        search?: string;
        category?: string;
        type?: string;
        page?: string;
        limit?: string;
      };

      const page = parseInt(query.page || '1', 10);
      const limit = Math.min(parseInt(query.limit || '20', 10), 50);
      const skip = (page - 1) * limit;
      const listingType = query.type || 'all';

      const listings: any[] = [];

      // Fetch assets if type is 'all' or 'asset'
      if (listingType === 'all' || listingType === 'asset') {
        const assets = await prisma.asset.findMany({
          where: {
            status: 'ACTIVE',
            ...(query.search && {
              OR: [
                { title: { contains: query.search, mode: 'insensitive' } },
                { description: { contains: query.search, mode: 'insensitive' } },
              ],
            }),
            ...(query.category && { category: query.category as any }),
          },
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
          orderBy: { createdAt: 'desc' },
        });

        assets.forEach((asset) => {
          listings.push({
            listingType: 'asset',
            id: asset.id,
            title: asset.title,
            description: asset.description,
            category: asset.category,
            price: asset.price.toString(),
            images: asset.images,
            status: asset.status,
            createdAt: asset.createdAt.toISOString(),
            seller: asset.seller,
          });
        });
      }

      // Fetch open deals if type is 'all' or 'deal'
      if (listingType === 'all' || listingType === 'deal') {
        const deals = await prisma.deal.findMany({
          where: {
            status: { in: ['PENDING', 'AWAITING_SELLER'] },
            customAssetName: { not: null }, // Only custom deals (not linked to assets)
            ...(query.search && {
              OR: [
                { customAssetName: { contains: query.search, mode: 'insensitive' } },
                { customDescription: { contains: query.search, mode: 'insensitive' } },
              ],
            }),
            ...(query.category && { customAssetType: query.category }),
          },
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
            buyer: {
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
          orderBy: { createdAt: 'desc' },
        });

        deals.forEach((deal) => {
          listings.push({
            listingType: 'deal',
            id: deal.id,
            title: deal.customAssetName,
            description: deal.customDescription,
            category: deal.customAssetType,
            price: deal.amount.toString(),
            images: deal.customImages || [],
            status: deal.status,
            createdAt: deal.createdAt.toISOString(),
            seller: deal.seller,
            buyer: deal.buyer,
          });
        });
      }

      // Sort by createdAt desc
      listings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      // Paginate
      const total = listings.length;
      const paginatedListings = listings.slice(skip, skip + limit);

      return reply.send(success({
        items: paginatedListings,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          hasNext: skip + limit < total,
          hasPrev: page > 1,
        },
      }));
    },
  });
}
