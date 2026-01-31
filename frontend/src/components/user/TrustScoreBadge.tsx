import { Shield, ShieldCheck, ShieldAlert, Crown } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

interface TrustScoreBadgeProps {
  score: number;
  level?: number;
  showScore?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function TrustScoreBadge({
  score,
  level,
  showScore = true,
  size = 'md',
  className = '',
}: TrustScoreBadgeProps) {
  // Determine level from score if not provided
  const effectiveLevel = level ?? getVerificationLevel(score);
  const levelInfo = getLevelInfo(effectiveLevel);

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs gap-1',
    md: 'px-3 py-1.5 text-sm gap-1.5',
    lg: 'px-4 py-2 text-base gap-2',
  };

  const iconSizes = {
    sm: 12,
    md: 16,
    lg: 20,
  };

  const IconComponent = levelInfo.icon;

  return (
    <div
      className={`
        inline-flex items-center rounded-full font-medium
        ${sizeClasses[size]}
        ${className}
      `}
      style={{
        background: levelInfo.background,
        color: levelInfo.color,
      }}
    >
      <IconComponent size={iconSizes[size]} />
      <span>{levelInfo.name}</span>
      {showScore && (
        <span
          className="opacity-75"
          style={{ fontSize: size === 'sm' ? '0.65rem' : size === 'md' ? '0.75rem' : '0.875rem' }}
        >
          {score}
        </span>
      )}
    </div>
  );
}

// Trust Score Progress Ring
interface TrustScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  className?: string;
}

export function TrustScoreRing({
  score,
  size = 80,
  strokeWidth = 6,
  showLabel = true,
  className = '',
}: TrustScoreRingProps) {
  const { colors } = useTheme();

  const level = getVerificationLevel(score);
  const levelInfo = getLevelInfo(level);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colors.surfaceBorder}
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={levelInfo.ringColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500 ease-out"
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-display text-lg font-semibold"
            style={{ color: colors.text }}
          >
            {score}
          </span>
          <span
            className="text-xs"
            style={{ color: colors.textSecondary }}
          >
            Trust
          </span>
        </div>
      )}
    </div>
  );
}

// Trust Score Breakdown
interface TrustScoreBreakdownProps {
  breakdown: {
    component: string;
    points: number;
    earned: boolean;
  }[];
  className?: string;
}

export function TrustScoreBreakdown({ breakdown, className = '' }: TrustScoreBreakdownProps) {
  const { colors } = useTheme();

  return (
    <div className={`space-y-2 ${className}`}>
      {breakdown.map((item, index) => (
        <div
          key={index}
          className="flex items-center justify-between py-2 px-3 rounded-lg"
          style={{
            background: item.earned ? `${colors.success}15` : colors.surfaceBorder,
          }}
        >
          <span
            className="text-sm"
            style={{ color: item.earned ? colors.text : colors.textTertiary }}
          >
            {item.component}
          </span>
          <span
            className="text-sm font-medium"
            style={{ color: item.earned ? colors.success : colors.textTertiary }}
          >
            {item.earned ? `+${item.points}` : `+${item.points}`}
          </span>
        </div>
      ))}
    </div>
  );
}

// Helper functions
function getVerificationLevel(score: number): number {
  if (score >= 90) return 3;
  if (score >= 60) return 2;
  if (score >= 30) return 1;
  return 0;
}

function getLevelInfo(level: number) {
  const levels = {
    0: {
      name: 'Unverified',
      icon: ShieldAlert,
      background: 'rgba(128, 128, 128, 0.15)',
      color: '#888888',
      ringColor: '#888888',
    },
    1: {
      name: 'Basic',
      icon: Shield,
      background: 'linear-gradient(135deg, #CD7F32 0%, #B87333 100%)',
      color: '#FFFFFF',
      ringColor: '#CD7F32',
    },
    2: {
      name: 'Verified',
      icon: ShieldCheck,
      background: 'linear-gradient(135deg, #C0C0C0 0%, #A8A8A8 100%)',
      color: '#333333',
      ringColor: '#C0C0C0',
    },
    3: {
      name: 'Premium',
      icon: Crown,
      background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
      color: '#333333',
      ringColor: '#FFD700',
    },
  };

  return levels[level as keyof typeof levels] || levels[0];
}

// Export helper for use elsewhere
export { getVerificationLevel, getLevelInfo };
