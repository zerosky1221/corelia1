import { ReactNode } from 'react';
import { useTheme } from '../../contexts/ThemeContext';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  animate?: boolean;
}

export function GlassCard({
  children,
  className = '',
  onClick,
  hoverable = false,
  padding = 'lg',
  animate = false,
}: GlassCardProps) {
  const { colors } = useTheme();

  const paddingClasses = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-5',
    xl: 'p-6',
  };

  return (
    <div
      onClick={onClick}
      className={`
        rounded-2xl border transition-all duration-300
        ${paddingClasses[padding]}
        ${hoverable ? 'cursor-pointer hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]' : ''}
        ${animate ? 'animate-fade-in' : ''}
        ${className}
      `}
      style={{
        background: colors.glass,
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderColor: colors.glassBorder,
      }}
    >
      {children}
    </div>
  );
}

// Subcomponents for structured content
export function GlassCardHeader({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex items-center justify-between mb-4 ${className}`}>
      {children}
    </div>
  );
}

export function GlassCardTitle({ children, className = '' }: { children: ReactNode; className?: string }) {
  const { colors } = useTheme();
  return (
    <h3
      className={`font-display text-lg font-semibold ${className}`}
      style={{ color: colors.text }}
    >
      {children}
    </h3>
  );
}

export function GlassCardContent({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      {children}
    </div>
  );
}

export function GlassCardFooter({ children, className = '' }: { children: ReactNode; className?: string }) {
  const { colors } = useTheme();
  return (
    <div
      className={`mt-4 pt-4 border-t ${className}`}
      style={{ borderColor: colors.glassBorder }}
    >
      {children}
    </div>
  );
}
