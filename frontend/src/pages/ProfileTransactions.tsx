import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, ArrowDownLeft, Loader2 } from 'lucide-react';
import { apiClient } from '../api/client';
import { Transaction, TransactionType, TRANSACTION_TYPE_LABELS, PaginatedData } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { BottomNav } from '../components/layout/BottomNav';
import { formatPrice, formatDate } from '../utils/format';

export default function ProfileTransactions() {
  const navigate = useNavigate();
  const { colors } = useTheme();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await apiClient.get<PaginatedData<Transaction>>(
          '/transactions',
          { limit: 50 }
        );
        setTransactions(response.items);
      } catch (err) {
        setError('Failed to load transactions');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  const getTransactionStyle = (_type: TransactionType, amount: string) => {
    const isPositive = parseFloat(amount) > 0;
    return {
      icon: isPositive ? ArrowDownLeft : ArrowUpRight,
      color: isPositive ? colors.success : colors.error,
      bgColor: isPositive ? `${colors.success}20` : `${colors.error}20`,
    };
  };

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: colors.background }}>
      {/* Header */}
      <div className="px-6 pt-14 pb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm mb-6"
          style={{ color: colors.textSecondary }}
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>Back</span>
        </button>

        <h1 className="text-2xl" style={{ fontFamily: 'Fraunces, serif', color: colors.text }}>
          Transaction History
        </h1>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin" style={{ color: colors.primary }} />
        </div>
      ) : error ? (
        <div className="px-6 text-center py-12">
          <p style={{ color: colors.error }}>{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2 rounded-xl"
            style={{ backgroundColor: colors.primary, color: colors.background }}
          >
            Retry
          </button>
        </div>
      ) : transactions.length === 0 ? (
        <div className="px-6 text-center py-12">
          <p style={{ color: colors.textSecondary }}>No transactions yet</p>
          <p className="text-sm mt-2" style={{ color: colors.textSecondary }}>
            Your transaction history will appear here
          </p>
        </div>
      ) : (
        <div className="px-6 space-y-3">
          {transactions.map((tx) => {
            const isPositive = parseFloat(tx.amount) > 0;
            const style = getTransactionStyle(tx.type, tx.amount);
            const Icon = style.icon;

            return (
              <button
                key={tx.id}
                onClick={() => tx.deal && navigate(`/deal/${tx.deal.id}`)}
                className="w-full rounded-xl p-5 border text-left"
                style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
                disabled={!tx.deal}
              >
                <div className="flex items-center gap-4">
                  {/* Icon */}
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: style.bgColor }}
                  >
                    <Icon className="w-5 h-5" style={{ color: style.color }} strokeWidth={1.5} />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p style={{ color: colors.text }}>
                      {TRANSACTION_TYPE_LABELS[tx.type]}
                    </p>
                    <p className="text-sm truncate" style={{ color: colors.textSecondary }}>
                      {tx.description || tx.deal?.asset?.title || 'Transaction'}
                    </p>
                    <p className="text-xs mt-1" style={{ color: colors.textSecondary }}>
                      {formatDate(tx.createdAt)}
                    </p>
                  </div>

                  {/* Amount */}
                  <div className="text-right">
                    <p
                      className="font-semibold"
                      style={{ fontFamily: 'Fraunces, serif', color: style.color }}
                    >
                      {isPositive ? '+' : ''}{formatPrice(tx.amount)}
                    </p>
                    <p className="text-xs" style={{ color: colors.textSecondary }}>
                      Balance: {formatPrice(tx.balanceAfter)}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <BottomNav />
    </div>
  );
}
