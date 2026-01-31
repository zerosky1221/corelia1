import { Search, Loader2, Package, Handshake } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { BottomNav } from '../components/layout/BottomNav';
import { listingsApi, Listing, ListingsQuery } from '../api/listings.api';
import { apiClient } from '../api/client';

type ListingFilter = 'all' | 'asset' | 'deal';

export function MarketplaceScreen() {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const [listings, setListings] = useState<Listing[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ListingFilter>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadListings();
  }, [filter]);

  const loadListings = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const query: ListingsQuery = {
        page: 1,
        limit: 50,
        type: filter,
      };
      if (search) {
        query.search = search;
      }
      const response = await listingsApi.getListings(query);
      setListings(response.items);
    } catch (err: any) {
      console.error('Failed to load listings:', err);
      setError(err.message || 'Failed to load listings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadListings();
  };

  const handleListingClick = (listing: Listing) => {
    if (listing.listingType === 'deal') {
      navigate(`/deal/${listing.id}`);
    } else {
      navigate(`/asset/${listing.id}`);
    }
  };

  const getImageUrl = (listing: Listing) => {
    const image = listing.images?.[0];
    if (!image) return null;
    if (image.startsWith('http')) return image;
    return `${apiClient.getBaseUrl()}${image}`;
  };

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: colors.background }}>
      <div className="px-6 pt-14 pb-6">
        <h1
          className="text-3xl mb-2"
          style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
        >
          Browse
        </h1>
        <p className="text-sm" style={{ color: colors.textSecondary }}>
          Assets and deals available for purchase
        </p>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="px-6 mb-4">
        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4"
            style={{ opacity: 0.4, color: colors.text }}
            strokeWidth={1.5}
          />
          <input
            type="text"
            placeholder="Search listings..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl pl-11 pr-4 py-4 border focus:outline-none"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.surfaceBorder,
              color: colors.text
            }}
          />
        </div>
      </form>

      {/* Filter Tabs */}
      <div className="px-6 mb-6">
        <div
          className="flex rounded-xl p-1"
          style={{ backgroundColor: colors.surface }}
        >
          {(['all', 'asset', 'deal'] as ListingFilter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="flex-1 py-2.5 text-sm rounded-lg transition-colors flex items-center justify-center gap-2"
              style={{
                backgroundColor: filter === f ? colors.primary : 'transparent',
                color: filter === f ? colors.background : colors.textSecondary,
              }}
            >
              {f === 'all' && 'All'}
              {f === 'asset' && (
                <>
                  <Package size={14} />
                  Assets
                </>
              )}
              {f === 'deal' && (
                <>
                  <Handshake size={14} />
                  Deals
                </>
              )}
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
            onClick={loadListings}
            className="mt-4 px-6 py-2 rounded-xl"
            style={{ backgroundColor: colors.primary, color: colors.background }}
          >
            Retry
          </button>
        </div>
      ) : listings.length === 0 ? (
        <div className="px-6 text-center py-12">
          <p style={{ color: colors.textSecondary }}>No listings found</p>
          <p className="text-sm mt-2" style={{ color: colors.textSecondary }}>
            Create a new deal or list an asset
          </p>
        </div>
      ) : (
        <div className="px-6">
          <div className="space-y-4">
            {listings.map((listing) => (
              <button
                key={`${listing.listingType}-${listing.id}`}
                onClick={() => handleListingClick(listing)}
                className="w-full rounded-xl p-5 border transition-colors text-left"
                style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
              >
                <div className="flex gap-4">
                  {/* Image */}
                  {getImageUrl(listing) ? (
                    <img
                      src={getImageUrl(listing)!}
                      alt={listing.title || 'Listing'}
                      className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                    />
                  ) : (
                    <div
                      className="w-20 h-20 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: colors.background }}
                    >
                      {listing.listingType === 'deal' ? (
                        <Handshake className="w-8 h-8" style={{ color: colors.textSecondary }} />
                      ) : (
                        <Package className="w-8 h-8" style={{ color: colors.textSecondary }} />
                      )}
                    </div>
                  )}

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-medium truncate" style={{ color: colors.text }}>
                        {listing.title || 'Untitled'}
                      </h3>
                      <span
                        className="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                        style={{
                          backgroundColor: listing.listingType === 'deal'
                            ? `${colors.primary}20`
                            : `${colors.success}20`,
                          color: listing.listingType === 'deal'
                            ? colors.primary
                            : colors.success,
                        }}
                      >
                        {listing.listingType === 'deal' ? 'Deal' : 'Asset'}
                      </span>
                    </div>

                    <p className="text-xs uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
                      {listing.category || 'Other'}
                    </p>

                    <div className="flex items-center justify-between">
                      <p
                        className="text-lg font-semibold"
                        style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
                      >
                        ${Number(listing.price).toLocaleString()}
                      </p>

                      {listing.seller && (
                        <div className="flex items-center gap-2">
                          {listing.seller.avatarUrl ? (
                            <img
                              src={listing.seller.avatarUrl}
                              alt={listing.seller.firstName}
                              className="w-5 h-5 rounded-full"
                            />
                          ) : null}
                          <span className="text-xs" style={{ color: colors.textSecondary }}>
                            {listing.seller.firstName}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
