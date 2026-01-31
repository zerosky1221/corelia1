import { FastifyInstance } from 'fastify';
import { prisma } from '../../utils/db.js';
import { config } from '../../config/index.js';
import { verifyTelegramInitData, parseMockInitData, parseInitDataUnsafe } from '../../utils/telegram.js';
import { TelegramAuthInput, AuthResponse } from './auth.schema.js';

export class AuthService {
  constructor(private fastify: FastifyInstance) {}

  async authenticateWithTelegram(input: TelegramAuthInput): Promise<AuthResponse> {
    let userData;

    // Check for mock data in development
    if (config.nodeEnv === 'development') {
      const mockData = parseMockInitData(input.initData);
      if (mockData) {
        userData = mockData;
      }
    }

    // In development mode with no valid bot token, parse without signature verification
    if (!userData && config.nodeEnv === 'development') {
      const botToken = config.telegram.botToken;
      const isPlaceholderToken = !botToken || botToken === 'your-telegram-bot-token' || botToken.length < 20;

      if (isPlaceholderToken) {
        console.log('[DEV] Bot token not configured, parsing initData without signature verification');
        userData = parseInitDataUnsafe(input.initData);
      }
    }

    // Verify real Telegram data (production or when bot token is configured)
    if (!userData) {
      userData = verifyTelegramInitData(input.initData, config.telegram.botToken);
    }

    const { user: telegramUser } = userData;

    // Upsert user
    const user = await prisma.user.upsert({
      where: { telegramId: BigInt(telegramUser.id) },
      update: {
        username: telegramUser.username || null,
        firstName: telegramUser.first_name,
        lastName: telegramUser.last_name || null,
        avatarUrl: telegramUser.photo_url || null,
      },
      create: {
        telegramId: BigInt(telegramUser.id),
        username: telegramUser.username || null,
        firstName: telegramUser.first_name,
        lastName: telegramUser.last_name || null,
        avatarUrl: telegramUser.photo_url || null,
      },
    });

    // Generate JWT
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    const token = this.fastify.jwt.sign(
      {
        id: user.id,
        telegramId: user.telegramId.toString(),
      },
      { expiresIn: config.jwt.expiresIn }
    );

    return {
      token,
      expiresAt: expiresAt.toISOString(),
      user: {
        id: user.id,
        telegramId: user.telegramId.toString(),
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        avatarUrl: user.avatarUrl,
        balance: user.balance.toString(),
        frozenBalance: user.frozenBalance.toString(),
        rating: user.rating.toString(),
        dealsCompleted: user.dealsCompleted,
      },
    };
  }
}
