import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, AlertTriangle, ChevronRight, Loader2 } from 'lucide-react';
import { assetsApi } from '../api/assets.api';
import { Asset, CATEGORY_LABELS } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../hooks/useAuth';
import { BottomNav } from '../components/layout/BottomNav';
import { formatPrice, formatDate } from '../utils/format';

export default function AssetDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { colors } = useTheme();
  const { user } = useAuth();

  const [asset, setAsset] = useState<Asset | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchAsset = async () => {
      setIsLoading(true);
      try {
        const data = await assetsApi.getAssetById(id);
        setAsset(data);
      } catch (err) {
        setError('Failed to load asset');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAsset();
  }, [id]);

  const handleBuy = () => {
    if (!asset) return;
    navigate(`/deal/initiate/${asset.id}`);
  };

  const isOwner = user?.id === asset?.seller?.id;
  const canBuy = asset?.status === 'ACTIVE' && !isOwner;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: colors.primary }} />
      </div>
    );
  }

  if (error || !asset) {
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
            <p style={{ color: colors.error }}>{error || 'Asset not found'}</p>
            <button
              onClick={() => navigate(-1)}
              className="mt-4 px-6 py-2 rounded-xl"
              style={{ backgroundColor: colors.primary, color: colors.background }}
            >
              Go Back
            </button>
          </div>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32" style={{ backgroundColor: colors.background }}>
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

        <h1 className="text-3xl mb-2" style={{ fontFamily: 'Fraunces, serif', color: colors.text }}>
          {asset.title}
        </h1>
        <p className="text-sm" style={{ color: colors.textSecondary }}>
          {CATEGORY_LABELS[asset.category]}
        </p>
      </div>

      {/* Image Gallery */}
      {asset.images && asset.images.length > 0 && (
        <div className="px-6 mb-6">
          <div className="rounded-xl overflow-hidden">
            <img
              src={asset.images[0].startsWith('/') ? `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${asset.images[0]}` : asset.images[0]}
              alt={asset.title}
              className="w-full h-64 object-cover"
            />
          </div>
          {asset.images.length > 1 && (
            <div className="flex gap-2 mt-2 overflow-x-auto">
              {asset.images.slice(1).map((img, idx) => (
                <img
                  key={idx}
                  src={img.startsWith('/') ? `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${img}` : img}
                  alt={`${asset.title} ${idx + 2}`}
                  className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Verification Status */}
      <div className="px-6 mb-6">
        <div
          className="rounded-xl p-5 border"
          style={{ backgroundColor: colors.surface, borderColor: colors.successBorder }}
        >
          <div className="flex items-center gap-3 mb-3">
            <Shield className="w-5 h-5" style={{ color: colors.success }} strokeWidth={1.5} />
            <p style={{ color: colors.success }}>Verified Asset</p>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: colors.textSecondary }}>
            This asset has been verified and is protected by escrow.
          </p>
        </div>
      </div>

      {/* Price & Details */}
      <div className="px-6 mb-6">
        <div
          className="rounded-xl p-6 border"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <p className="text-xs uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
            Listed Price
          </p>
          <h2
            className="text-4xl mb-6"
            style={{ fontFamily: 'Fraunces, serif', fontWeight: 500, color: colors.text }}
          >
            {formatPrice(asset.price)}
          </h2>

          <div className="space-y-3">
            <div className="flex justify-between py-3 border-t" style={{ borderColor: colors.surfaceBorder }}>
              <span className="text-sm" style={{ color: colors.textSecondary }}>Status</span>
              <span className="text-sm" style={{ color: colors.text }}>{asset.status}</span>
            </div>
            <div className="flex justify-between py-3 border-t" style={{ borderColor: colors.surfaceBorder }}>
              <span className="text-sm" style={{ color: colors.textSecondary }}>Listed</span>
              <span className="text-sm" style={{ color: colors.text }}>{formatDate(asset.createdAt)}</span>
            </div>
            {asset.seller && (
              <button
                onClick={() => navigate(`/user/${asset.seller!.id}`)}
                className="flex justify-between items-center w-full py-3 border-t"
                style={{ borderColor: colors.surfaceBorder }}
              >
                <span className="text-sm" style={{ color: colors.textSecondary }}>Seller</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm" style={{ color: colors.text }}>
                    {asset.seller.firstName} {asset.seller.lastName || ''}
                  </span>
                  <ChevronRight className="w-4 h-4" style={{ opacity: 0.4, color: colors.text }} strokeWidth={1.5} />
                </div>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="px-6 mb-6">
        <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
          Description
        </h3>
        <div
          className="rounded-xl p-6 border"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: colors.textSecondary, opacity: 0.9 }}>
            {asset.description}
          </p>
        </div>
      </div>

      {/* Transaction Notice */}
      <div className="px-6 mb-6">
        <div
          className="rounded-xl p-5 border"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ opacity: 0.4, color: colors.text }} strokeWidth={1.5} />
            <div>
              <p className="text-sm mb-1" style={{ color: colors.text }}>Transaction Notice</p>
              <p className="text-xs leading-relaxed" style={{ color: colors.textSecondary }}>
                All sales are final. Escrow protection is available. Platform fee applies.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Bottom Actions */}
      <div
        className="fixed bottom-16 left-0 right-0 max-w-lg mx-auto px-6 py-4 border-t"
        style={{ backgroundColor: colors.background, borderColor: colors.surfaceBorder }}
      >
        {isOwner ? (
          <button
            onClick={() => navigate(`/asset/${asset.id}/edit`)}
            className="w-full rounded-xl py-4"
            style={{ backgroundColor: colors.primary, color: colors.background }}
          >
            Edit Asset
          </button>
        ) : canBuy ? (
          <button
            onClick={handleBuy}
            className="w-full rounded-xl py-4 flex items-center justify-center gap-2"
            style={{ backgroundColor: colors.primary, color: colors.background }}
          >
            Initiate Deal — {formatPrice(asset.price)}
          </button>
        ) : (
          <button
            disabled
            className="w-full rounded-xl py-4 opacity-50"
            style={{ backgroundColor: colors.surfaceBorder, color: colors.text }}
          >
            Not Available
          </button>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
