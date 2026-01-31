import { FastifyRequest, FastifyReply } from 'fastify';
import { Prisma } from '@prisma/client';

// Extended FastifyRequest with user
export interface AuthenticatedRequest extends FastifyRequest {
  user: {
    id: string;
    telegramId: bigint;
  };
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: true;
  data: T;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

// Error codes
export const ErrorCodes = {
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INSUFFICIENT_BALANCE: 'INSUFFICIENT_BALANCE',
  INVALID_STATUS: 'INVALID_STATUS',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  INVALID_TELEGRAM_DATA: 'INVALID_TELEGRAM_DATA',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
} as const;

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];

// Pagination params
export interface PaginationParams {
  page: number;
  limit: number;
}

// Telegram user from initData
export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  language_code?: string;
}

// Deal status transitions
export const DealStatusTransitions: Record<string, string[]> = {
  PENDING_PAYMENT: ['PAYMENT_HELD', 'CANCELLED'],
  PAYMENT_HELD: ['ASSET_TRANSFERRED', 'DISPUTED', 'CANCELLED', 'REFUNDED'],
  ASSET_TRANSFERRED: ['CONFIRMED', 'DISPUTED'],
  CONFIRMED: ['COMPLETED'],
  COMPLETED: [],
  DISPUTED: ['REFUNDED', 'COMPLETED'],
  CANCELLED: [],
  REFUNDED: [],
};

// Route handler type
export type RouteHandler<T = unknown> = (
  request: FastifyRequest,
  reply: FastifyReply
) => Promise<T>;

export type AuthRouteHandler<T = unknown> = (
  request: AuthenticatedRequest,
  reply: FastifyReply
) => Promise<T>;

// Prisma types
export type UserWithRelations = Prisma.UserGetPayload<{
  include: {
    assets: true;
    dealsAsBuyer: true;
    dealsAsSeller: true;
  };
}>;

export type AssetWithSeller = Prisma.AssetGetPayload<{
  include: {
    seller: true;
  };
}>;

export type DealWithRelations = Prisma.DealGetPayload<{
  include: {
    asset: true;
    buyer: true;
    seller: true;
    messages: true;
  };
}>;
