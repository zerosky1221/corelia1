import { TransactionType } from '@prisma/client';
import { prisma } from '../../utils/db.js';
import { getPaginationParams, getOffset } from '../../utils/response.js';

interface TransactionsQuery {
  type?: string;
  page?: string;
  limit?: string;
}

export class TransactionsService {
  async getTransactions(userId: string, query: TransactionsQuery) {
    const pagination = getPaginationParams(query);

    const where = {
      userId,
      ...(query.type && { type: query.type as TransactionType }),
    };

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: {
          deal: {
            include: { asset: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: getOffset(pagination),
        take: pagination.limit,
      }),
      prisma.transaction.count({ where }),
    ]);

    return {
      items: transactions.map((t) => ({
        id: t.id,
        type: t.type,
        amount: t.amount.toString(),
        balanceBefore: t.balanceBefore.toString(),
        balanceAfter: t.balanceAfter.toString(),
        description: t.description,
        createdAt: t.createdAt.toISOString(),
        deal: t.deal
          ? {
              id: t.deal.id,
              asset: t.deal.asset
                ? {
                    id: t.deal.asset.id,
                    title: t.deal.asset.title,
                  }
                : null,
            }
          : null,
      })),
      total,
      pagination,
    };
  }
}
