import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Loader2 } from 'lucide-react';
import { usersApi } from '../api/users.api';
import { Asset, AssetStatus, CATEGORY_LABELS } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../hooks/useAuth';
import { BottomNav } from '../components/layout/BottomNav';
import { useInfiniteScroll, useIntersectionObserver } from '../hooks/useInfiniteScroll';
import { formatPrice } from '../utils/format';

type StatusFilter = AssetStatus | 'all';

const statusFilters: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'RESERVED', label: 'Reserved' },
  { value: 'SOLD', label: 'Sold' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export default function ProfileAssets() {
  const navigate = useNavigate();
  const { colors } = useTheme();
  const { user } = useAuth();
  const [status, setStatus] = useState<StatusFilter>('all');

  const fetchAssets = useCallback(
    async (page: number) => {
      if (!user) return { items: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0, hasNext: false, hasPrev: false } };
      return usersApi.getUserAssets(user.id, {
        page,
        limit: 20,
        ...(status !== 'all' && { status }),
      });
    },
    [user, status]
  );

  const { items, isLoading, isLoadingMore, error, loadMore, refresh, hasMore } =
    useInfiniteScroll<Asset>({ fetchFn: fetchAssets });

  const loadMoreRef = useIntersectionObserver(() => {
    if (hasMore && !isLoadingMore) {
      loadMore();
    }
  });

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

        <div className="flex items-center justify-between">
          <h1 className="text-2xl" style={{ fontFamily: 'Fraunces, serif', color: colors.text }}>
            My Assets
          </h1>
          <button
            onClick={() => navigate('/asset/create')}
            className="p-2 rounded-lg"
            style={{ backgroundColor: colors.primary, color: colors.background }}
          >
            <Plus className="w-5 h-5" strokeWidth={1.5} />
          </button>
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
          <p style={{ color: colors.textSecondary }}>No assets yet</p>
          <p className="text-sm mt-2 mb-6" style={{ color: colors.textSecondary }}>
            Create your first asset
          </p>
          <button
            onClick={() => navigate('/asset/create')}
            className="px-6 py-3 rounded-xl"
            style={{ backgroundColor: colors.primary, color: colors.background }}
          >
            Create Asset
          </button>
        </div>
      ) : (
        <>
          <div className="px-6 space-y-3">
            {items.map((asset) => (
              <button
                key={asset.id}
                onClick={() => navigate(`/asset/${asset.id}`)}
                className="w-full rounded-xl p-5 border text-left"
                style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
              >
                <div className="flex gap-4">
                  {asset.images?.[0] && (
                    <img
                      src={asset.images[0].startsWith('/') ? `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${asset.images[0]}` : asset.images[0]}
                      alt={asset.title}
                      className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="mb-1 truncate" style={{ color: colors.text }}>{asset.title}</p>
                    <p className="text-xs uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
                      {CATEGORY_LABELS[asset.category]}
                    </p>
                    <p
                      className="text-lg font-semibold"
                      style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
                    >
                      {formatPrice(asset.price)}
                    </p>
                  </div>
                  <div
                    className="px-2.5 py-1.5 rounded-md h-fit"
                    style={{
                      backgroundColor: asset.status === 'ACTIVE' ? colors.success : colors.surfaceBorder,
                      opacity: asset.status === 'ACTIVE' ? 0.2 : 1,
                    }}
                  >
                    <span
                      className="text-xs font-medium"
                      style={{ color: asset.status === 'ACTIVE' ? colors.success : colors.text }}
                    >
                      {asset.status}
                    </span>
                  </div>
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
