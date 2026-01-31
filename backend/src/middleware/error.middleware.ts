import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { ErrorCodes, ApiError } from '../types/index.js';

// Re-export ErrorCodes for convenience
export { ErrorCodes } from '../types/index.js';

export class AppError extends Error {
  constructor(
    public code: string,
    public message: string,
    public statusCode: number = 400,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function errorMiddleware(
  error: FastifyError | AppError | ZodError,
  request: FastifyRequest,
  reply: FastifyReply
) {
  request.log.error(error);

  // Zod validation error
  if (error instanceof ZodError) {
    const response: ApiError = {
      success: false,
      error: {
        code: ErrorCodes.VALIDATION_ERROR,
        message: 'Validation failed',
        details: {
          errors: error.errors.map((e) => ({
            path: e.path.join('.'),
            message: e.message,
          })),
        },
      },
    };
    return reply.status(422).send(response);
  }

  // Custom AppError
  if (error instanceof AppError) {
    const response: ApiError = {
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    };
    return reply.status(error.statusCode).send(response);
  }

  // JWT errors
  if (error.code === 'FST_JWT_NO_AUTHORIZATION_IN_HEADER' ||
      error.code === 'FST_JWT_AUTHORIZATION_TOKEN_INVALID') {
    const response: ApiError = {
      success: false,
      error: {
        code: ErrorCodes.UNAUTHORIZED,
        message: 'Authentication required',
      },
    };
    return reply.status(401).send(response);
  }

  // Default internal error
  const response: ApiError = {
    success: false,
    error: {
      code: ErrorCodes.INTERNAL_ERROR,
      message: 'Internal server error',
    },
  };
  return reply.status(500).send(response);
}

// Helper functions to throw common errors
export function notFound(message = 'Resource not found') {
  throw new AppError(ErrorCodes.NOT_FOUND, message, 404);
}

export function unauthorized(message = 'Unauthorized') {
  throw new AppError(ErrorCodes.UNAUTHORIZED, message, 401);
}

export function forbidden(message = 'Access denied') {
  throw new AppError(ErrorCodes.FORBIDDEN, message, 403);
}

export function invalidStatus(message = 'Invalid status for this operation') {
  throw new AppError(ErrorCodes.INVALID_STATUS, message, 400);
}

export function insufficientBalance(message = 'Insufficient balance') {
  throw new AppError(ErrorCodes.INSUFFICIENT_BALANCE, message, 400);
}

export function validationError(message: string, details?: Record<string, unknown>) {
  throw new AppError(ErrorCodes.VALIDATION_ERROR, message, 422, details);
}

export function badRequest(message: string, details?: Record<string, unknown>) {
  throw new AppError(ErrorCodes.VALIDATION_ERROR, message, 400, details);
}
