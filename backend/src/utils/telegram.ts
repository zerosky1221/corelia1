import crypto from 'crypto';
import { TelegramUser, ErrorCodes } from '../types/index.js';
import { AppError } from '../middleware/error.middleware.js';

interface ParsedInitData {
  user: TelegramUser;
  authDate: number;
  hash: string;
  queryId?: string;
}

export function verifyTelegramInitData(initData: string, botToken: string): ParsedInitData {
  const urlParams = new URLSearchParams(initData);
  const hash = urlParams.get('hash');

  if (!hash) {
    throw new AppError(ErrorCodes.INVALID_TELEGRAM_DATA, 'Missing hash in init data', 400);
  }

  urlParams.delete('hash');

  // Sort parameters and create data check string
  const dataCheckString = Array.from(urlParams.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');

  // Calculate secret key
  const secretKey = crypto
    .createHmac('sha256', 'WebAppData')
    .update(botToken)
    .digest();

  // Calculate hash
  const calculatedHash = crypto
    .createHmac('sha256', secretKey)
    .update(dataCheckString)
    .digest('hex');

  if (calculatedHash !== hash) {
    throw new AppError(ErrorCodes.INVALID_TELEGRAM_DATA, 'Invalid init data signature', 400);
  }

  // Parse user data
  const userJson = urlParams.get('user');
  if (!userJson) {
    throw new AppError(ErrorCodes.INVALID_TELEGRAM_DATA, 'Missing user data', 400);
  }

  let user: TelegramUser;
  try {
    user = JSON.parse(userJson);
  } catch {
    throw new AppError(ErrorCodes.INVALID_TELEGRAM_DATA, 'Invalid user JSON', 400);
  }

  const authDateStr = urlParams.get('auth_date');
  if (!authDateStr) {
    throw new AppError(ErrorCodes.INVALID_TELEGRAM_DATA, 'Missing auth_date', 400);
  }

  const authDate = parseInt(authDateStr, 10);

  // Check if data is not too old (24 hours)
  const now = Math.floor(Date.now() / 1000);
  const maxAge = 86400; // 24 hours
  if (now - authDate > maxAge) {
    throw new AppError(ErrorCodes.INVALID_TELEGRAM_DATA, 'Init data expired', 400);
  }

  return {
    user,
    authDate,
    hash,
    queryId: urlParams.get('query_id') || undefined,
  };
}

// For development without Telegram
export function parseMockInitData(initData: string): ParsedInitData | null {
  if (!initData.startsWith('mock:')) {
    return null;
  }

  try {
    const data = JSON.parse(initData.slice(5));
    return {
      user: data.user,
      authDate: Math.floor(Date.now() / 1000),
      hash: 'mock-hash',
    };
  } catch {
    return null;
  }
}

// Parse Telegram initData WITHOUT verifying signature (for development only)
export function parseInitDataUnsafe(initData: string): ParsedInitData | null {
  try {
    const urlParams = new URLSearchParams(initData);

    // Parse user data
    const userJson = urlParams.get('user');
    if (!userJson) {
      return null;
    }

    const user: TelegramUser = JSON.parse(userJson);

    const authDateStr = urlParams.get('auth_date');
    const authDate = authDateStr ? parseInt(authDateStr, 10) : Math.floor(Date.now() / 1000);
    const hash = urlParams.get('hash') || 'dev-hash';

    return {
      user,
      authDate,
      hash,
      queryId: urlParams.get('query_id') || undefined,
    };
  } catch {
    return null;
  }
}
