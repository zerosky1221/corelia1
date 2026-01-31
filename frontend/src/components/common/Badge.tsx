import { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'copper';
  size?: 'sm' | 'md';
  className?: string;
}

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  className = '',
}: BadgeProps) {
  const variants = {
    default: 'bg-bg-card text-text-secondary',
    success: 'bg-success/20 text-success',
    warning: 'bg-warning/20 text-warning',
    error: 'bg-error/20 text-error',
    info: 'bg-blue-500/20 text-blue-400',
    copper: 'bg-accent-copper/20 text-accent-copper',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
  };

  return (
    <span
      className={`inline-flex items-center font-medium rounded-pill ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </span>
  );
}

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function DealStatusBadge({ status, className = '' }: StatusBadgeProps) {
  const statusConfig: Record<
    string,
    { variant: BadgeProps['variant']; label: string }
  > = {
    PENDING_PAYMENT: { variant: 'warning', label: 'Awaiting Payment' },
    PAYMENT_HELD: { variant: 'info', label: 'Payment Held' },
    ASSET_TRANSFERRED: { variant: 'info', label: 'Asset Transferred' },
    CONFIRMED: { variant: 'success', label: 'Confirmed' },
    COMPLETED: { variant: 'success', label: 'Completed' },
    DISPUTED: { variant: 'error', label: 'In Dispute' },
    CANCELLED: { variant: 'default', label: 'Cancelled' },
    REFUNDED: { variant: 'warning', label: 'Refunded' },
  };

  const config = statusConfig[status] || { variant: 'default', label: status };

  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  );
}

export function AssetStatusBadge({ status, className = '' }: StatusBadgeProps) {
  const statusConfig: Record<
    string,
    { variant: BadgeProps['variant']; label: string }
  > = {
    ACTIVE: { variant: 'success', label: 'Active' },
    RESERVED: { variant: 'warning', label: 'Reserved' },
    SOLD: { variant: 'default', label: 'Sold' },
    CANCELLED: { variant: 'error', label: 'Cancelled' },
  };

  const config = statusConfig[status] || { variant: 'default', label: status };

  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  );
}
