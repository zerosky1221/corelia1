import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Clock, Flame, Plus, Eye, Heart } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { Layout } from '../components/layout/Layout';
import { auctionsApi, Auction } from '../api/auctions.api';

const CATEGORIES = [
  { value: 'All', label: 'All' },
  { value: 'ACCOUNT', label: 'Account' },
  { value: 'DOMAIN', label: 'Domain' },
  { value: 'LICENSE', label: 'License' },
  { value: 'NFT', label: 'NFT' },
  { value: 'SOFTWARE', label: 'Software' },
  { value: 'TELEGRAM_GIFT', label: 'Gift' },
  { value: 'USERNAME', label: 'Username' },
  { value: 'OTHER', label: 'Other' },
];
const SORT_OPTIONS = [
  { value: 'endingSoon', label: 'Ending Soon' },
  { value: 'newlyListed', label: 'Newly Listed' },
  { value: 'priceLow', label: 'Price: Low to High' },
  { value: 'priceHigh', label: 'Price: High to Low' },
  { value: 'mostBids', label: 'Most Bids' },
];

export function AuctionsListScreen() {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState<string>('endingSoon');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadAuctions();
  }, [category, sortBy]);

  const loadAuctions = async () => {
    try {
      setLoading(true);
      const filters: Record<string, string> = { sortBy };
      if (category !== 'All') filters.category = category;
      if (search) filters.search = search;
      const data = await auctionsApi.getAll(filters);
      setAuctions(data);
    } catch (error) {
      console.error('Failed to load auctions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    loadAuctions();
  };

  const getTimeColor = (endTime: string) => {
    const { hours, isEnded } = auctionsApi.getTimeRemaining(endTime);
    if (isEnded) return colors.textSecondary;
    if (hours < 1) return colors.error;
    if (hours < 24) return colors.warning;
    return colors.textSecondary;
  };

  return (
    <Layout>
      {/* Header */}
      <div className="px-6 pt-14 pb-4 safe-area-top">
        <div className="flex items-center justify-between mb-4">
          <h1
            className="text-2xl"
            style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
          >
            Auctions
          </h1>
          <button
            onClick={() => navigate('/auctions/create')}
            className="flex items-center gap-2 px-4 py-2 rounded-full"
            style={{ backgroundColor: colors.primary, color: colors.background }}
          >
            <Plus className="w-4 h-4" />
            <span className="text-sm font-medium">Create</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="flex gap-2 mb-4">
          <div
            className="flex-1 flex items-center gap-2 px-4 py-3 rounded-xl border"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            <Search className="w-4 h-4" style={{ color: colors.textSecondary }} />
            <input
              type="text"
              placeholder="Search auctions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1 bg-transparent outline-none text-sm"
              style={{ color: colors.text }}
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-4 rounded-xl border"
            style={{
              backgroundColor: showFilters ? colors.primary : colors.surface,
              borderColor: showFilters ? colors.primary : colors.surfaceBorder,
              color: showFilters ? colors.background : colors.text,
            }}
          >
            <Filter className="w-4 h-4" />
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div
            className="p-4 rounded-xl mb-4 border"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            <div className="mb-4">
              <p className="text-xs uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
                Sort By
              </p>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full p-2 rounded-lg border text-sm"
                style={{
                  backgroundColor: colors.background,
                  borderColor: colors.surfaceBorder,
                  color: colors.text,
                }}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-6 px-6 scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              className="px-4 py-2 rounded-full text-sm whitespace-nowrap"
              style={{
                backgroundColor: category === cat.value ? colors.primary : colors.surface,
                color: category === cat.value ? colors.background : colors.textSecondary,
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Auctions List */}
      <div className="px-6 pb-24">
        {loading ? (
          <div className="flex justify-center py-12">
            <div
              className="w-8 h-8 border-2 rounded-full animate-spin"
              style={{ borderColor: colors.surfaceBorder, borderTopColor: colors.primary }}
            />
          </div>
        ) : auctions.length === 0 ? (
          <div className="text-center py-12">
            <p style={{ color: colors.textSecondary }}>No auctions found</p>
            <button
              onClick={() => navigate('/auctions/create')}
              className="mt-4 px-6 py-2 rounded-full"
              style={{ backgroundColor: colors.primary, color: colors.background }}
            >
              Create First Auction
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {auctions.map((auction) => (
              <button
                key={auction.id}
                onClick={() => navigate(`/auctions/${auction.id}`)}
                className="w-full rounded-xl overflow-hidden border text-left"
                style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
              >
                {/* Image */}
                <div className="relative h-48 bg-gray-200">
                  {auction.images?.[0] ? (
                    <img
                      src={auction.images[0]}
                      alt={auction.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center"
                      style={{ backgroundColor: colors.surfaceBorder }}
                    >
                      <span style={{ color: colors.textSecondary }}>No Image</span>
                    </div>
                  )}
                  {/* Time Badge */}
                  <div
                    className="absolute top-3 left-3 px-3 py-1 rounded-full flex items-center gap-1.5"
                    style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
                  >
                    <Clock className="w-3.5 h-3.5" style={{ color: getTimeColor(auction.endTime) }} />
                    <span className="text-xs font-medium" style={{ color: getTimeColor(auction.endTime) }}>
                      {auctionsApi.formatTimeRemaining(auction.endTime)}
                    </span>
                  </div>
                  {/* Hot Badge */}
                  {auction.bidCount >= 10 && (
                    <div
                      className="absolute top-3 right-3 px-3 py-1 rounded-full flex items-center gap-1.5"
                      style={{ backgroundColor: colors.error }}
                    >
                      <Flame className="w-3.5 h-3.5 text-white" />
                      <span className="text-xs font-medium text-white">Hot</span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium line-clamp-1" style={{ color: colors.text }}>
                      {auction.title}
                    </h3>
                    <span
                      className="text-xs px-2 py-1 rounded"
                      style={{ backgroundColor: `${colors.primary}20`, color: colors.primary }}
                    >
                      {auction.category}
                    </span>
                  </div>

                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-xs" style={{ color: colors.textSecondary }}>
                        Current Bid
                      </p>
                      <p
                        className="text-xl font-semibold"
                        style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
                      >
                        ${(auction.currentBid || auction.startingPrice).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-xs" style={{ color: colors.textSecondary }}>
                      <div className="flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" />
                        <span>{auction.viewCount}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Heart className="w-3.5 h-3.5" />
                        <span>{auction.watcherCount}</span>
                      </div>
                      <span>{auction.bidCount} bids</span>
                    </div>
                  </div>

                  {auction.buyNowPrice && (
                    <div
                      className="mt-3 pt-3 border-t flex justify-between items-center"
                      style={{ borderColor: colors.surfaceBorder }}
                    >
                      <span className="text-xs" style={{ color: colors.textSecondary }}>
                        Buy Now
                      </span>
                      <span className="font-medium" style={{ color: colors.success }}>
                        ${auction.buyNowPrice.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
