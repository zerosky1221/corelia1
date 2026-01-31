import { useNavigate } from 'react-router-dom';
import { Deal } from '../../types';
import { formatPrice, formatRelativeTime } from '../../utils/format';
import { DealStatusBadge } from '../common/Badge';
import { useAuth } from '../../hooks/useAuth';

interface DealCardProps {
  deal: Deal;
}

export function DealCard({ deal }: DealCardProps) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const isBuyer = user?.id === deal.buyer?.id;
  const counterparty = isBuyer ? deal.seller : deal.buyer;
  const roleLabel = isBuyer ? 'Buying from' : 'Selling to';

  return (
    <div
      className="bg-bg-card rounded-card p-4 cursor-pointer hover:bg-border/50 transition-colors"
      onClick={() => navigate(`/deal/${deal.id}`)}
    >
      <div className="flex items-start gap-3">
        {/* Asset image */}
        {deal.asset?.images?.[0] && (
          <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-bg-secondary">
            <img
              src={deal.asset.images[0]}
              alt={deal.asset.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Deal info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-text-primary line-clamp-1">
            {deal.asset?.title || 'Unknown Asset'}
          </h3>
          <p className="text-sm text-text-secondary mt-0.5">
            {roleLabel}{' '}
            <span className="text-text-primary">
              {counterparty?.username || counterparty?.firstName || 'Unknown'}
            </span>
          </p>
          <div className="flex items-center gap-2 mt-2">
            <DealStatusBadge status={deal.status} />
            <span className="text-xs text-text-secondary">
              {formatRelativeTime(deal.createdAt)}
            </span>
          </div>
        </div>

        {/* Price */}
        <div className="text-right">
          <span className="font-serif text-lg font-semibold text-accent-copper">
            {formatPrice(deal.amount)}
          </span>
        </div>
      </div>
    </div>
  );
}
