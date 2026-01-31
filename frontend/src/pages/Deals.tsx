import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { dealsApi, DealsQuery } from '../api/deals.api';
import { Deal, DealStatus, DEAL_STATUS_LABELS } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { BottomNav } from '../components/layout/BottomNav';
import { useInfiniteScroll, useIntersectionObserver } from '../hooks/useInfiniteScroll';
import { formatPrice, formatDate } from '../utils/format';

type RoleFilter = 'all' | 'buyer' | 'seller';
type StatusFilter = DealStatus | 'all';

const statusFilters: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'PENDING', label: 'New' },
  { value: 'PENDING_PAYMENT', label: 'Awaiting Payment' },
  { value: 'PAYMENT_HELD', label: 'In Escrow' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'DISPUTED', label: 'Disputed' },
];

export default function Deals() {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const [role, setRole] = useState<RoleFilter>('all');
  const [status, setStatus] = useState<StatusFilter>('all');

  const fetchDeals = useCallback(
    async (page: number) => {
      const query: DealsQuery = {
        page,
        limit: 20,
        ...(role !== 'all' && { role }),
        ...(status !== 'all' && { status }),
      };
      return dealsApi.getDeals(query);
    },
    [role, status]
  );

  const { items, isLoading, isLoadingMore, error, loadMore, refresh, hasMore } =
    useInfiniteScroll<Deal>({ fetchFn: fetchDeals });

  const loadMoreRef = useIntersectionObserver(() => {
    if (hasMore && !isLoadingMore) {
      loadMore();
    }
  });

  const getStatusIcon = (dealStatus: DealStatus) => {
    if (['COMPLETED'].includes(dealStatus)) {
      return <CheckCircle className="w-3 h-3" style={{ color: colors.success }} />;
    }
    if (['DISPUTED', 'CANCELLED'].includes(dealStatus)) {
      return <AlertCircle className="w-3 h-3" style={{ color: colors.error }} />;
    }
    return <Clock className="w-3 h-3" style={{ color: colors.primary }} />;
  };

  const getStatusStyle = (dealStatus: DealStatus) => {
    if (['COMPLETED'].includes(dealStatus)) {
      return { backgroundColor: colors.surface, borderColor: colors.successBorder };
    }
    if (['DISPUTED', 'CANCELLED'].includes(dealStatus)) {
      return { backgroundColor: colors.surface, borderColor: colors.errorBorder };
    }
    return { backgroundColor: colors.surfaceBorder };
  };

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: colors.background }}>
      {/* Header */}
      <div className="px-6 pt-14 pb-6">
        <h1
          className="text-3xl mb-2"
          style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
        >
          Deals
        </h1>
        <p className="text-sm" style={{ color: colors.textSecondary }}>
          Your transactions and escrow deals
        </p>
      </div>

      {/* Role tabs */}
      <div className="px-6 mb-4">
        <div
          className="flex rounded-xl p-1"
          style={{ backgroundColor: colors.surface }}
        >
          {(['all', 'buyer', 'seller'] as RoleFilter[]).map((r) => (
            <button
              key={r}
              onClick={() => {
                setRole(r);
                setTimeout(refresh, 0);
              }}
              className="flex-1 py-2 text-sm rounded-lg transition-colors"
              style={{
                backgroundColor: role === r ? colors.primary : 'transparent',
                color: role === r ? colors.background : colors.textSecondary,
              }}
            >
              {r === 'all' ? 'All' : r === 'buyer' ? 'Buying' : 'Selling'}
            </button>
          ))}
        </div>
      </div>

      {/* Status filter */}
      <div className="px-6 mb-6">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {statusFilters.map((sf) => (
            <button
              key={sf.value}
              onClick={() => {
                setStatus(sf.value);
                setTimeout(refresh, 0);
              }}
              className="flex-shrink-0 px-4 py-2 rounded-xl text-sm transition-colors border"
              style={{
                backgroundColor: status === sf.value ? colors.primary : colors.surface,
                color: status === sf.value ? colors.background : colors.text,
                borderColor: status === sf.value ? colors.primary : colors.surfaceBorder,
              }}
            >
              {sf.label}
            </button>
          ))}
        </div>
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
            onClick={refresh}
            className="mt-4 px-6 py-2 rounded-xl"
            style={{ backgroundColor: colors.primary, color: colors.background }}
          >
            Retry
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="px-6 text-center py-12">
          <p style={{ color: colors.textSecondary }}>No deals found</p>
          <p className="text-sm mt-2" style={{ color: colors.textSecondary }}>
            Your deals will appear here
          </p>
        </div>
      ) : (
        <>
          <div className="px-6 space-y-3">
            {items.map((deal) => (
              <button
                key={deal.id}
                onClick={() => navigate(`/deal/${deal.id}`)}
                className="w-full rounded-xl p-5 border text-left"
                style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <p className="mb-1" style={{ color: colors.text }}>
                      {deal.asset?.title || deal.customAssetName || 'Custom Deal'}
                    </p>
                    <p
                      className="text-lg font-semibold"
                      style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
                    >
                      {formatPrice(deal.amount)}
                    </p>
                  </div>
                  <div
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border"
                    style={getStatusStyle(deal.status)}
                  >
                    {getStatusIcon(deal.status)}
                    <span className="text-xs font-medium" style={{ color: colors.text }}>
                      {DEAL_STATUS_LABELS[deal.status]}
                    </span>
                  </div>
                </div>
                <div
                  className="flex items-center justify-between text-xs pt-3 border-t"
                  style={{ borderColor: colors.surfaceBorder, color: colors.textSecondary }}
                >
                  <span>Created {formatDate(deal.createdAt)}</span>
                </div>
              </button>
            ))}
          </div>

          <div ref={loadMoreRef} className="h-20 flex items-center justify-center">
            {isLoadingMore && (
              <Loader2 className="w-6 h-6 animate-spin" style={{ color: colors.primary }} />
            )}
          </div>
        </>
      )}

      <BottomNav />
    </div>
  );
}
