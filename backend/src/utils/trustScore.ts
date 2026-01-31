export const TRUST_SCORE = {
  COMPONENTS: {
    WALLET_CONNECTED: 20,
    TELEGRAM_VERIFIED: 10,
    IDENTITY_DOC: 20,
    ADDRESS_PROOF: 20,
    BANK_LINKED: 10,
    DEALS_BONUS: 2,
    DEALS_MAX_BONUS: 20,
    RATING_MULTIPLIER: 5,
  },

  LEVELS: {
    0: { min: 0, max: 29, name: 'Unverified', limit: 100 },
    1: { min: 30, max: 59, name: 'Basic', limit: 1000 },
    2: { min: 60, max: 89, name: 'Verified', limit: 10000 },
    3: { min: 90, max: 100, name: 'Premium', limit: Infinity },
  },
} as const;

export interface UserForTrustScore {
  walletConnected: boolean;
  telegramVerified: boolean;
  identityVerified: boolean;
  addressVerified: boolean;
  bankLinked: boolean;
  dealsCompleted: number;
  rating: number;
}

export function calculateTrustScore(user: UserForTrustScore): number {
  let score = 0;
  const C = TRUST_SCORE.COMPONENTS;

  if (user.walletConnected) score += C.WALLET_CONNECTED;
  if (user.telegramVerified) score += C.TELEGRAM_VERIFIED;
  if (user.identityVerified) score += C.IDENTITY_DOC;
  if (user.addressVerified) score += C.ADDRESS_PROOF;
  if (user.bankLinked) score += C.BANK_LINKED;

  const dealsBonus = Math.min(user.dealsCompleted * C.DEALS_BONUS, C.DEALS_MAX_BONUS);
  score += dealsBonus;

  if (user.rating > 3) {
    score += Math.round((user.rating - 3) * C.RATING_MULTIPLIER);
  }

  return Math.min(score, 100);
}

export function getVerificationLevel(score: number): number {
  if (score >= 90) return 3;
  if (score >= 60) return 2;
  if (score >= 30) return 1;
  return 0;
}

export function getVerificationLevelName(level: number): string {
  const levelInfo = TRUST_SCORE.LEVELS[level as keyof typeof TRUST_SCORE.LEVELS];
  return levelInfo?.name || 'Unknown';
}

export function getDealLimit(level: number): number {
  const levelInfo = TRUST_SCORE.LEVELS[level as keyof typeof TRUST_SCORE.LEVELS];
  return levelInfo?.limit || 100;
}

export interface TrustScoreBreakdown {
  total: number;
  level: number;
  levelName: string;
  dealLimit: number;
  components: {
    walletConnected: number;
    telegramVerified: number;
    identityVerified: number;
    addressVerified: number;
    bankLinked: number;
    dealsBonus: number;
    ratingBonus: number;
  };
}

export function getTrustScoreBreakdown(user: UserForTrustScore): TrustScoreBreakdown {
  const C = TRUST_SCORE.COMPONENTS;

  const components = {
    walletConnected: user.walletConnected ? C.WALLET_CONNECTED : 0,
    telegramVerified: user.telegramVerified ? C.TELEGRAM_VERIFIED : 0,
    identityVerified: user.identityVerified ? C.IDENTITY_DOC : 0,
    addressVerified: user.addressVerified ? C.ADDRESS_PROOF : 0,
    bankLinked: user.bankLinked ? C.BANK_LINKED : 0,
    dealsBonus: Math.min(user.dealsCompleted * C.DEALS_BONUS, C.DEALS_MAX_BONUS),
    ratingBonus: user.rating > 3 ? Math.round((user.rating - 3) * C.RATING_MULTIPLIER) : 0,
  };

  const total = Math.min(
    Object.values(components).reduce((sum, val) => sum + val, 0),
    100
  );

  const level = getVerificationLevel(total);

  return {
    total,
    level,
    levelName: getVerificationLevelName(level),
    dealLimit: getDealLimit(level),
    components,
  };
}
