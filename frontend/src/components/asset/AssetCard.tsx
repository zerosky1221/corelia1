import { useNavigate } from 'react-router-dom';
import { Asset, CATEGORY_LABELS } from '../../types';
import { formatPrice } from '../../utils/format';
import { Badge } from '../common/Badge';

interface AssetCardProps {
  asset: Asset;
  showSeller?: boolean;
}

export function AssetCard({ asset, showSeller = true }: AssetCardProps) {
  const navigate = useNavigate();

  const imageUrl = asset.images[0] || '/placeholder.jpg';

  return (
    <div
      className="bg-bg-card rounded-card overflow-hidden shadow-card cursor-pointer hover:scale-[1.02] transition-transform"
      onClick={() => navigate(`/asset/${asset.id}`)}
    >
      <div className="relative h-40 bg-bg-secondary">
        <img
          src={imageUrl}
          alt={asset.title}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.currentTarget.src = '/placeholder.jpg';
          }}
        />
        <div className="absolute top-2 left-2">
          <Badge variant="copper" size="sm">
            {CATEGORY_LABELS[asset.category]}
          </Badge>
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-medium text-text-primary line-clamp-1 mb-1">
          {asset.title}
        </h3>
        <p className="text-sm text-text-secondary line-clamp-2 mb-3">
          {asset.description}
        </p>

        <div className="flex items-center justify-between">
          <span className="font-serif text-xl font-semibold text-accent-copper">
            {formatPrice(asset.price)}
          </span>

          {showSeller && asset.seller && (
            <div className="flex items-center gap-2">
              {asset.seller.avatarUrl ? (
                <img
                  src={asset.seller.avatarUrl}
                  alt={asset.seller.firstName}
                  className="w-6 h-6 rounded-full object-cover"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-accent-copper flex items-center justify-center">
                  <span className="text-xs text-white font-medium">
                    {asset.seller.firstName.charAt(0)}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-1 text-xs text-text-secondary">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="w-3.5 h-3.5 text-warning"
                >
                  <path
                    fillRule="evenodd"
                    d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>{parseFloat(asset.seller.rating || '5').toFixed(1)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
