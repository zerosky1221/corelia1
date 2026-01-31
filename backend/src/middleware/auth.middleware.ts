import { FastifyRequest, FastifyReply } from 'fastify';
import { unauthorized } from './error.middleware.js';

interface JWTPayload {
  id: string;
  telegramId: string;
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: JWTPayload;
    user: {
      id: string;
      telegramId: bigint;
    };
  }
}

export async function authMiddleware(
  request: FastifyRequest,
  _reply: FastifyReply
): Promise<void> {
  try {
    const decoded = await request.jwtVerify<JWTPayload>();
    request.user = {
      id: decoded.id,
      telegramId: BigInt(decoded.telegramId),
    };
  } catch {
    unauthorized('Invalid or expired token');
  }
}

export async function optionalAuthMiddleware(
  request: FastifyRequest,
  _reply: FastifyReply
): Promise<void> {
  try {
    const authHeader = request.headers.authorization;
    if (authHeader) {
      const decoded = await request.jwtVerify<JWTPayload>();
      request.user = {
        id: decoded.id,
        telegramId: BigInt(decoded.telegramId),
      };
    }
  } catch {
    // Ignore auth errors for optional auth
  }
}
