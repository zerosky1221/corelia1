import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Clock, Eye, Heart, HeartOff, User, Shield, Gavel,
  AlertCircle, ChevronDown, ChevronUp, Zap
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuthStore } from '../store/authStore';
import { auctionsApi, Auction, Bid } from '../api/auctions.api';

export function AuctionDetailScreen() {
  const { id } = useParams<{ id: string }>();
  const { colors } = useTheme();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();

  const [auction, setAuction] = useState<Auction | null>(null);
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState('');
  const [showBidHistory, setShowBidHistory] = useState(false);
  const [placingBid, setPlacingBid] = useState(false);
  const [buyingNow, setBuyingNow] = useState(false);
  const [error, setError] = useState('');
  const [timeRemaining, setTimeRemaining] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, isEnded: false });

  useEffect(() => {
    if (id) loadAuction();
  }, [id]);

  useEffect(() => {
    if (!auction) return;
    const interval = setInterval(() => {
      setTimeRemaining(auctionsApi.getTimeRemaining(auction.endTime));
    }, 1000);
    return () => clearInterval(interval);
  }, [auction]);

  const loadAuction = async () => {
    try {
      setLoading(true);
      const data = await auctionsApi.getById(id!);
      setAuction(data);
      setBidAmount(String(auctionsApi.getNextMinBid(data.currentPrice)));
      setTimeRemaining(auctionsApi.getTimeRemaining(data.endTime));
    } catch (error) {
      console.error('Failed to load auction:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceBid = async () => {
    if (!isAuthenticated) {
      navigate('/wallet/connect');
      return;
    }
    if (!auction) return;

    const amount = parseFloat(bidAmount);
    const minBid = auctionsApi.getNextMinBid(auction.currentPrice);

    if (amount < minBid) {
      setError(`Minimum bid is $${minBid}`);
      return;
    }

    try {
      setError('');
      setPlacingBid(true);
      await auctionsApi.placeBid(auction.id, { amount });
      await loadAuction();
    } catch (err: unknown) {
      const error = err as { message?: string };
      setError(error.message || 'Failed to place bid');
    } finally {
      setPlacingBid(false);
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      navigate('/wallet/connect');
      return;
    }
    if (!auction?.buyNowPrice) return;

    try {
      setBuyingNow(true);
      await auctionsApi.buyNow(auction.id);
      navigate('/deals');
    } catch (err: unknown) {
      const error = err as { message?: string };
      setError(error.message || 'Failed to buy');
    } finally {
      setBuyingNow(false);
    }
  };

  const handleToggleWatch = async () => {
    if (!isAuthenticated || !auction) return;
    try {
      const result = await auctionsApi.toggleWatch(auction.id);
      setAuction({ ...auction, isWatching: result.watching });
    } catch (error) {
      console.error('Failed to toggle watch:', error);
    }
  };

  const isOwner = user?.id === auction?.sellerId;
  const canBid = !isOwner && auction?.status === 'ACTIVE' && !timeRemaining.isEnded;
  const fees = auction ? auctionsApi.calculateFees(auction.currentPrice) : null;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background }}>
        <div
          className="w-8 h-8 border-2 rounded-full animate-spin"
          style={{ borderColor: colors.surfaceBorder, borderTopColor: colors.primary }}
        />
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background }}>
        <p style={{ color: colors.textSecondary }}>Auction not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32" style={{ backgroundColor: colors.background }}>
      {/* Header */}
      <div className="sticky top-0 z-10 px-6 py-4 flex items-center justify-between safe-area-top" style={{ backgroundColor: colors.background }}>
        <button onClick={() => navigate(-1)} className="p-2 -ml-2">
          <ArrowLeft className="w-5 h-5" style={{ color: colors.text }} />
        </button>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5" style={{ color: colors.textSecondary }}>
            <Eye className="w-4 h-4" />
            <span className="text-sm">{auction.viewCount}</span>
          </div>
          <button onClick={handleToggleWatch}>
            {auction.isWatching ? (
              <HeartOff className="w-5 h-5" style={{ color: colors.error }} />
            ) : (
              <Heart className="w-5 h-5" style={{ color: colors.textSecondary }} />
            )}
          </button>
        </div>
      </div>

      {/* Image Gallery */}
      <div className="relative h-72 bg-gray-200">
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
        {/* Status Badge */}
        <div
          className="absolute bottom-4 left-4 px-3 py-1.5 rounded-full"
          style={{
            backgroundColor: auction.status === 'ACTIVE' ? colors.success : colors.textSecondary,
            color: colors.background,
          }}
        >
          <span className="text-xs font-medium uppercase">{auction.status}</span>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 pt-6">
        {/* Title & Category */}
        <div className="mb-4">
          <span
            className="text-xs px-2 py-1 rounded"
            style={{ backgroundColor: `${colors.primary}20`, color: colors.primary }}
          >
            {auction.category}
          </span>
          <h1
            className="text-2xl mt-2"
            style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
          >
            {auction.title}
          </h1>
        </div>

        {/* Time Remaining */}
        <div
          className="p-4 rounded-xl mb-4 border"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Clock className="w-4 h-4" style={{ color: timeRemaining.isEnded ? colors.error : colors.primary }} />
            <span className="text-sm" style={{ color: colors.textSecondary }}>
              {timeRemaining.isEnded ? 'Auction Ended' : 'Time Remaining'}
            </span>
          </div>
          {!timeRemaining.isEnded && (
            <div className="flex gap-4">
              {timeRemaining.days > 0 && (
                <div className="text-center">
                  <p className="text-2xl font-semibold" style={{ color: colors.text }}>{timeRemaining.days}</p>
                  <p className="text-xs" style={{ color: colors.textSecondary }}>Days</p>
                </div>
              )}
              <div className="text-center">
                <p className="text-2xl font-semibold" style={{ color: colors.text }}>{timeRemaining.hours}</p>
                <p className="text-xs" style={{ color: colors.textSecondary }}>Hours</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-semibold" style={{ color: colors.text }}>{timeRemaining.minutes}</p>
                <p className="text-xs" style={{ color: colors.textSecondary }}>Min</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-semibold" style={{ color: colors.text }}>{timeRemaining.seconds}</p>
                <p className="text-xs" style={{ color: colors.textSecondary }}>Sec</p>
              </div>
            </div>
          )}
        </div>

        {/* Current Price */}
        <div
          className="p-4 rounded-xl mb-4 border"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs uppercase tracking-wider mb-1" style={{ color: colors.textSecondary }}>
                Current Bid
              </p>
              <p
                className="text-3xl font-semibold"
                style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
              >
                ${auction.currentPrice.toLocaleString()}
              </p>
              <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                {auction.bidCount} bid{auction.bidCount !== 1 ? 's' : ''}
              </p>
            </div>
            {auction.reservePrice && auction.currentPrice < auction.reservePrice && (
              <div
                className="px-3 py-1.5 rounded-lg"
                style={{ backgroundColor: `${colors.warning}20` }}
              >
                <p className="text-xs" style={{ color: colors.warning }}>Reserve not met</p>
              </div>
            )}
          </div>
        </div>

        {/* Seller Info */}
        <div
          className="p-4 rounded-xl mb-4 border"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{ backgroundColor: colors.surfaceBorder }}
            >
              {auction.seller?.avatarUrl ? (
                <img src={auction.seller.avatarUrl} className="w-full h-full rounded-full" alt="" />
              ) : (
                <User className="w-6 h-6" style={{ color: colors.textSecondary }} />
              )}
            </div>
            <div className="flex-1">
              <p className="font-medium" style={{ color: colors.text }}>
                {auction.seller?.username || 'Seller'}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <Shield className="w-3.5 h-3.5" style={{ color: colors.success }} />
                <span className="text-sm" style={{ color: colors.textSecondary }}>
                  Trust Score: {auction.seller?.trustScore || 0}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mb-4">
          <h3 className="font-medium mb-2" style={{ color: colors.text }}>Description</h3>
          <p className="text-sm leading-relaxed" style={{ color: colors.textSecondary }}>
            {auction.description}
          </p>
        </div>

        {/* Details */}
        <div
          className="p-4 rounded-xl mb-4 border"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <h3 className="font-medium mb-3" style={{ color: colors.text }}>Details</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm" style={{ color: colors.textSecondary }}>Condition</span>
              <span className="text-sm font-medium" style={{ color: colors.text }}>{auction.condition}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm" style={{ color: colors.textSecondary }}>Starting Price</span>
              <span className="text-sm font-medium" style={{ color: colors.text }}>
                ${auction.startingPrice.toLocaleString()}
              </span>
            </div>
            {auction.buyNowPrice && (
              <div className="flex justify-between">
                <span className="text-sm" style={{ color: colors.textSecondary }}>Buy Now Price</span>
                <span className="text-sm font-medium" style={{ color: colors.success }}>
                  ${auction.buyNowPrice.toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Fees Info */}
        {fees && (
          <div
            className="p-4 rounded-xl mb-4 border"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            <h3 className="font-medium mb-3" style={{ color: colors.text }}>Fee Breakdown</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm" style={{ color: colors.textSecondary }}>Buyer Fee (1%)</span>
                <span className="text-sm" style={{ color: colors.text }}>${fees.buyerFee}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm" style={{ color: colors.textSecondary }}>Total You Pay</span>
                <span className="text-sm font-medium" style={{ color: colors.text }}>${fees.buyerPays}</span>
              </div>
            </div>
          </div>
        )}

        {/* Bid History */}
        <button
          onClick={() => setShowBidHistory(!showBidHistory)}
          className="w-full p-4 rounded-xl mb-4 border flex items-center justify-between"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <div className="flex items-center gap-2">
            <Gavel className="w-4 h-4" style={{ color: colors.primary }} />
            <span style={{ color: colors.text }}>Bid History ({auction.bidCount})</span>
          </div>
          {showBidHistory ? (
            <ChevronUp className="w-4 h-4" style={{ color: colors.textSecondary }} />
          ) : (
            <ChevronDown className="w-4 h-4" style={{ color: colors.textSecondary }} />
          )}
        </button>

        {showBidHistory && auction.bids && (
          <div
            className="mb-4 p-4 rounded-xl border"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            {auction.bids.length === 0 ? (
              <p className="text-sm text-center" style={{ color: colors.textSecondary }}>
                No bids yet
              </p>
            ) : (
              <div className="space-y-3">
                {auction.bids.map((bid: Bid, index: number) => (
                  <div key={bid.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: colors.surfaceBorder }}
                      >
                        <User className="w-4 h-4" style={{ color: colors.textSecondary }} />
                      </div>
                      <div>
                        <p className="text-sm" style={{ color: colors.text }}>
                          {bid.bidder?.username || 'Bidder'}
                          {index === 0 && (
                            <span className="ml-2 text-xs px-2 py-0.5 rounded" style={{ backgroundColor: colors.success, color: colors.background }}>
                              Winning
                            </span>
                          )}
                        </p>
                        <p className="text-xs" style={{ color: colors.textSecondary }}>
                          {new Date(bid.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <p className="font-medium" style={{ color: colors.text }}>
                      ${bid.amount.toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      {canBid && (
        <div
          className="fixed bottom-0 left-0 right-0 p-6 border-t safe-area-bottom"
          style={{ backgroundColor: colors.background, borderColor: colors.surfaceBorder }}
        >
          {error && (
            <div
              className="mb-3 p-3 rounded-lg flex items-center gap-2"
              style={{ backgroundColor: `${colors.error}20` }}
            >
              <AlertCircle className="w-4 h-4" style={{ color: colors.error }} />
              <p className="text-sm" style={{ color: colors.error }}>{error}</p>
            </div>
          )}

          <div className="flex gap-3">
            {/* Bid Input */}
            <div className="flex-1">
              <div
                className="flex items-center rounded-xl border overflow-hidden"
                style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
              >
                <span className="px-3 text-lg" style={{ color: colors.textSecondary }}>$</span>
                <input
                  type="number"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  className="flex-1 py-3 bg-transparent outline-none text-lg"
                  style={{ color: colors.text }}
                  min={auctionsApi.getNextMinBid(auction.currentPrice)}
                />
              </div>
              <p className="text-xs mt-1" style={{ color: colors.textSecondary }}>
                Min: ${auctionsApi.getNextMinBid(auction.currentPrice)}
              </p>
            </div>

            {/* Bid Button */}
            <button
              onClick={handlePlaceBid}
              disabled={placingBid}
              className="px-6 rounded-xl flex items-center gap-2"
              style={{ backgroundColor: colors.primary, color: colors.background }}
            >
              <Gavel className="w-4 h-4" />
              <span className="font-medium">{placingBid ? 'Placing...' : 'Bid'}</span>
            </button>
          </div>

          {/* Buy Now Button */}
          {auction.buyNowPrice && (
            <button
              onClick={handleBuyNow}
              disabled={buyingNow}
              className="w-full mt-3 py-3 rounded-xl flex items-center justify-center gap-2"
              style={{ backgroundColor: colors.success, color: colors.background }}
            >
              <Zap className="w-4 h-4" />
              <span className="font-medium">
                {buyingNow ? 'Processing...' : `Buy Now for $${auction.buyNowPrice.toLocaleString()}`}
              </span>
            </button>
          )}
        </div>
      )}

      {isOwner && auction.status === 'ACTIVE' && (
        <div
          className="fixed bottom-0 left-0 right-0 p-6 border-t safe-area-bottom"
          style={{ backgroundColor: colors.background, borderColor: colors.surfaceBorder }}
        >
          <p className="text-sm text-center mb-3" style={{ color: colors.textSecondary }}>
            You are the seller of this auction
          </p>
          <button
            onClick={async () => {
              await auctionsApi.cancel(auction.id);
              navigate('/auctions');
            }}
            className="w-full py-3 rounded-xl border"
            style={{ borderColor: colors.error, color: colors.error }}
          >
            Cancel Auction
          </button>
        </div>
      )}
    </div>
  );
}
