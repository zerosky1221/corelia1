import { useState, useEffect } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

interface CountdownTimerProps {
  endTime: string | Date;
  onEnd?: () => void;
  variant?: 'default' | 'compact' | 'large';
}

export function CountdownTimer({ endTime, onEnd, variant = 'default' }: CountdownTimerProps) {
  const { colors } = useTheme();
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());
  const [isUrgent, setIsUrgent] = useState(false);

  function calculateTimeLeft() {
    const end = new Date(endTime).getTime();
    const now = Date.now();
    const diff = end - now;

    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };

    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((diff % (1000 * 60)) / 1000),
      total: diff,
    };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft();
      setTimeLeft(newTimeLeft);
      setIsUrgent(newTimeLeft.total > 0 && newTimeLeft.total < 5 * 60 * 1000);

      if (newTimeLeft.total <= 0) {
        clearInterval(timer);
        onEnd?.();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [endTime, onEnd]);

  const pad = (n: number) => n.toString().padStart(2, '0');

  if (timeLeft.total <= 0) {
    return (
      <span className="text-sm font-medium" style={{ color: colors.error }}>
        Ended
      </span>
    );
  }

  const urgentColor = colors.error;
  const normalColor = colors.primary;
  const currentColor = isUrgent ? urgentColor : normalColor;

  if (variant === 'compact') {
    return (
      <div
        className={`flex items-center gap-1.5 ${isUrgent ? 'animate-pulse' : ''}`}
        style={{ color: currentColor }}
      >
        {isUrgent ? <AlertTriangle size={14} /> : <Clock size={14} />}
        <span className="font-mono text-sm font-medium">
          {timeLeft.days > 0 && `${timeLeft.days}d `}
          {pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:{pad(timeLeft.seconds)}
        </span>
      </div>
    );
  }

  if (variant === 'large') {
    return (
      <div className={`${isUrgent ? 'animate-pulse' : ''}`}>
        <div className="flex items-center gap-2 mb-2" style={{ color: currentColor }}>
          {isUrgent ? <AlertTriangle size={18} /> : <Clock size={18} />}
          <span className="text-sm font-medium">
            {isUrgent ? 'Ending soon!' : 'Time remaining'}
          </span>
        </div>
        <div className="flex gap-3">
          {timeLeft.days > 0 && (
            <div className="text-center">
              <div
                className="text-2xl font-mono font-bold"
                style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
              >
                {timeLeft.days}
              </div>
              <div className="text-xs" style={{ color: colors.textSecondary }}>days</div>
            </div>
          )}
          <div className="text-center">
            <div
              className="text-2xl font-mono font-bold"
              style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
            >
              {pad(timeLeft.hours)}
            </div>
            <div className="text-xs" style={{ color: colors.textSecondary }}>hours</div>
          </div>
          <div className="text-center">
            <div
              className="text-2xl font-mono font-bold"
              style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
            >
              {pad(timeLeft.minutes)}
            </div>
            <div className="text-xs" style={{ color: colors.textSecondary }}>min</div>
          </div>
          <div className="text-center">
            <div
              className="text-2xl font-mono font-bold"
              style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
            >
              {pad(timeLeft.seconds)}
            </div>
            <div className="text-xs" style={{ color: colors.textSecondary }}>sec</div>
          </div>
        </div>
      </div>
    );
  }

  // Default variant
  return (
    <div
      className={`flex items-center gap-2 ${isUrgent ? 'animate-pulse' : ''}`}
      style={{ color: currentColor }}
    >
      {isUrgent ? <AlertTriangle size={16} /> : <Clock size={16} />}
      <span className="font-mono font-medium">
        {timeLeft.days > 0 && `${timeLeft.days}d `}
        {pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:{pad(timeLeft.seconds)}
      </span>
    </div>
  );
}
