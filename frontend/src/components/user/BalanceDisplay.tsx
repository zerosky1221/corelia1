import { formatBalance } from '../../utils/format';

interface BalanceDisplayProps {
  balance: string | number;
  frozenBalance?: string | number;
  size?: 'sm' | 'md' | 'lg';
}

export function BalanceDisplay({
  balance,
  frozenBalance,
  size = 'md',
}: BalanceDisplayProps) {
  const numBalance = typeof balance === 'string' ? parseFloat(balance) : balance;
  const numFrozen = frozenBalance
    ? typeof frozenBalance === 'string'
      ? parseFloat(frozenBalance)
      : frozenBalance
    : 0;

  const sizes = {
    sm: { container: 'p-3', title: 'text-xs', value: 'text-lg' },
    md: { container: 'p-4', title: 'text-sm', value: 'text-2xl' },
    lg: { container: 'p-6', title: 'text-base', value: 'text-3xl' },
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className={`bg-bg-card rounded-card ${sizes[size].container}`}>
        <p className={`text-text-secondary ${sizes[size].title} mb-1`}>Available</p>
        <p className={`font-serif font-bold text-success ${sizes[size].value}`}>
          {formatBalance(numBalance)}
        </p>
      </div>

      <div className={`bg-bg-card rounded-card ${sizes[size].container}`}>
        <p className={`text-text-secondary ${sizes[size].title} mb-1`}>Frozen</p>
        <p className={`font-serif font-bold text-warning ${sizes[size].value}`}>
          {formatBalance(numFrozen)}
        </p>
      </div>
    </div>
  );
}
