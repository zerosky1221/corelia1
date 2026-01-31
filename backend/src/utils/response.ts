import { ApiResponse, PaginatedResponse, PaginationParams } from '../types/index.js';

export function success<T>(data: T): ApiResponse<T> {
  return {
    success: true,
    data,
  };
}

export function paginated<T>(
  items: T[],
  total: number,
  params: PaginationParams
): ApiResponse<PaginatedResponse<T>> {
  const totalPages = Math.ceil(total / params.limit);

  return {
    success: true,
    data: {
      items,
      pagination: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages,
        hasNext: params.page < totalPages,
        hasPrev: params.page > 1,
      },
    },
  };
}

export function getPaginationParams(
  query: { page?: string; limit?: string },
  defaultLimit = 20,
  maxLimit = 100
): PaginationParams {
  const page = Math.max(1, parseInt(query.page || '1', 10));
  const limit = Math.min(
    maxLimit,
    Math.max(1, parseInt(query.limit || String(defaultLimit), 10))
  );

  return { page, limit };
}

export function getOffset(params: PaginationParams): number {
  return (params.page - 1) * params.limit;
}
