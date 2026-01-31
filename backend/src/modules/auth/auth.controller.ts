import { FastifyRequest, FastifyReply } from 'fastify';
import { telegramAuthSchema, TelegramAuthInput } from './auth.schema.js';
import { AuthService } from './auth.service.js';
import { success } from '../../utils/response.js';

export class AuthController {
  constructor(private authService: AuthService) {}

  async telegramAuth(
    request: FastifyRequest<{ Body: TelegramAuthInput }>,
    reply: FastifyReply
  ) {
    const input = telegramAuthSchema.parse(request.body);
    const result = await this.authService.authenticateWithTelegram(input);
    return reply.send(success(result));
  }
}
