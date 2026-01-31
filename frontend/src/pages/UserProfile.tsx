import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Loader2 } from 'lucide-react';
import { usersApi } from '../api/users.api';
import { User, Asset, Review, CATEGORY_LABELS } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { BottomNav } from '../components/layout/BottomNav';
import { useInfiniteScroll, useIntersectionObserver } from '../hooks/useInfiniteScroll';
import { formatDate, formatRelativeTime, formatPrice } from '../utils/format';

function getInitials(firstName?: string, lastName?: string) {
  const first = firstName?.[0]?.toUpperCase() || '';
  const last = lastName?.[0]?.toUpperCase() || '';
  return first + last || '?';
}

export default function UserProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { colors } = useTheme();
  const [user, setUser] = useState<User | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'assets' | 'reviews'>('assets');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchUser = async () => {
      try {
        const [userData, reviewsData] = await Promise.all([
          usersApi.getUserById(id),
          usersApi.getUserReviews(id, { limit: 10 }),
        ]);
        setUser(userData);
        setReviews(reviewsData.items);
      } catch (err) {
        setError('Failed to load user');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [id]);

  const fetchAssets = useCallback(
    async (page: number) => {
      if (!id) return { items: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0, hasNext: false, hasPrev: false } };
      return usersApi.getUserAssets(id, { page, limit: 20, status: 'ACTIVE' });
    },
    [id]
  );

  const {
    items: assets,
    isLoading: assetsLoading,
    isLoadingMore,
    loadMore,
    hasMore,
  } = useInfiniteScroll<Asset>({ fetchFn: fetchAssets });

  const loadMoreRef = useIntersectionObserver(() => {
    if (hasMore && !isLoadingMore) {
      loadMore();
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: colors.primary }} />
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen pb-24" style={{ backgroundColor: colors.background }}>
        <div className="px-6 pt-14">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm mb-6"
            style={{ color: colors.textSecondary }}
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Back</span>
          </button>
          <div className="text-center py-12">
            <p style={{ color: colors.error }}>{error || 'User not found'}</p>
          </div>
        </div>
        <BottomNav />
      </div>
    );
  }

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

        {/* Profile Info */}
        <div className="flex items-center gap-4">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.firstName}
              className="w-20 h-20 rounded-full object-cover"
            />
          ) : (
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{ backgroundColor: colors.primary }}
            >
              <span className="text-2xl font-semibold" style={{ color: colors.background }}>
                {getInitials(user.firstName, user.lastName || undefined)}
              </span>
            </div>
          )}

          <div className="flex-1">
            <h1 className="text-xl" style={{ fontFamily: 'Fraunces, serif', color: colors.text }}>
              {user.firstName} {user.lastName || ''}
            </h1>
            {user.username && (
              <p className="text-sm" style={{ color: colors.textSecondary }}>@{user.username}</p>
            )}
            <div className="flex items-center gap-2 mt-2">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-current" style={{ color: colors.primary }} />
                <span className="text-sm" style={{ color: colors.text }}>{user.rating || '5.0'}</span>
              </div>
              <span className="text-sm" style={{ color: colors.textSecondary }}>
                • {user.dealsCompleted || 0} deals
              </span>
            </div>
          </div>
        </div>

        <p className="text-sm mt-4" style={{ color: colors.textSecondary }}>
          Member since {formatDate(user.createdAt || new Date().toISOString())}
        </p>
      </div>

      {/* Tabs */}
      <div className="px-6 mb-6">
        <div
          className="flex rounded-xl p-1"
          style={{ backgroundColor: colors.surface }}
        >
          <button
            onClick={() => setActiveTab('assets')}
            className="flex-1 py-2 text-sm rounded-lg transition-colors"
            style={{
              backgroundColor: activeTab === 'assets' ? colors.primary : 'transparent',
              color: activeTab === 'assets' ? colors.background : colors.textSecondary,
            }}
          >
            Assets
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className="flex-1 py-2 text-sm rounded-lg transition-colors"
            style={{
              backgroundColor: activeTab === 'reviews' ? colors.primary : 'transparent',
              color: activeTab === 'reviews' ? colors.background : colors.textSecondary,
            }}
          >
            Reviews ({reviews.length})
          </button>
        </div>
      </div>

      {/* Tab content */}
      <div className="px-6">
        {activeTab === 'assets' ? (
          assetsLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin" style={{ color: colors.primary }} />
            </div>
          ) : assets.length === 0 ? (
            <div className="text-center py-12">
              <p style={{ color: colors.textSecondary }}>No active assets</p>
              <p className="text-sm mt-2" style={{ color: colors.textSecondary }}>
                This user has no active listings
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {assets.map((asset) => (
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
          )
        ) : reviews.length === 0 ? (
          <div className="text-center py-12">
            <p style={{ color: colors.textSecondary }}>No reviews yet</p>
            <p className="text-sm mt-2" style={{ color: colors.textSecondary }}>
              This user hasn't received any reviews
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="rounded-xl p-5 border"
                style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
              >
                <div className="flex items-start gap-3">
                  {review.reviewer?.avatarUrl ? (
                    <img
                      src={review.reviewer.avatarUrl}
                      alt={review.reviewer.firstName}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: colors.primary }}
                    >
                      <span className="text-sm font-medium" style={{ color: colors.background }}>
                        {review.reviewer ? getInitials(review.reviewer.firstName) : '?'}
                      </span>
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p style={{ color: colors.text }}>
                        {review.reviewer?.firstName || 'Anonymous'}
                      </p>
                      <span className="text-xs" style={{ color: colors.textSecondary }}>
                        {formatRelativeTime(review.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-3 h-3"
                          style={{
                            color: i < review.rating ? colors.primary : colors.surfaceBorder,
                            fill: i < review.rating ? colors.primary : 'none',
                          }}
                        />
                      ))}
                    </div>
                    {review.comment && (
                      <p className="text-sm mt-2" style={{ color: colors.textSecondary }}>
                        {review.comment}
                      </p>
                    )}
                    {review.deal?.asset && (
                      <p className="text-xs mt-2" style={{ color: colors.textSecondary }}>
                        For: {review.deal.asset.title}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
