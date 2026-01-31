import { Deal, DealStatus } from '../../types';
import { Button } from '../common/Button';
import { useAuth } from '../../hooks/useAuth';

interface DealActionsProps {
  deal: Deal;
  onPay: () => void;
  onConfirmTransfer: () => void;
  onConfirmReceipt: () => void;
  onCancel: () => void;
  onDispute: () => void;
  isLoading?: boolean;
}

export function DealActions({
  deal,
  onPay,
  onConfirmTransfer,
  onConfirmReceipt,
  onCancel,
  onDispute,
  isLoading = false,
}: DealActionsProps) {
  const { user } = useAuth();
  const isBuyer = user?.id === deal.buyer?.id;
  const isSeller = user?.id === deal.seller?.id;

  const renderActions = () => {
    const status = deal.status as DealStatus;

    switch (status) {
      case 'PENDING_PAYMENT':
        return (
          <div className="space-y-2">
            {isBuyer && (
              <Button fullWidth onClick={onPay} isLoading={isLoading}>
                Pay ${deal.amount}
              </Button>
            )}
            <Button fullWidth variant="outline" onClick={onCancel} disabled={isLoading}>
              Cancel Deal
            </Button>
          </div>
        );

      case 'PAYMENT_HELD':
        return (
          <div className="space-y-2">
            {isSeller && (
              <Button fullWidth onClick={onConfirmTransfer} isLoading={isLoading}>
                Confirm Asset Transfer
              </Button>
            )}
            {isBuyer && (
              <p className="text-sm text-text-secondary text-center">
                Waiting for seller to confirm asset transfer...
              </p>
            )}
            <Button fullWidth variant="outline" onClick={onDispute} disabled={isLoading}>
              Open Dispute
            </Button>
            {isSeller && (
              <Button fullWidth variant="ghost" onClick={onCancel} disabled={isLoading}>
                Cancel & Refund
              </Button>
            )}
          </div>
        );

      case 'ASSET_TRANSFERRED':
        return (
          <div className="space-y-2">
            {isBuyer && (
              <Button fullWidth onClick={onConfirmReceipt} isLoading={isLoading}>
                Confirm Receipt
              </Button>
            )}
            {isSeller && (
              <p className="text-sm text-text-secondary text-center">
                Waiting for buyer to confirm receipt...
              </p>
            )}
            <Button fullWidth variant="outline" onClick={onDispute} disabled={isLoading}>
              Open Dispute
            </Button>
          </div>
        );

      case 'DISPUTED':
        return (
          <div className="bg-error/10 border border-error/20 rounded-lg p-4 text-center">
            <p className="text-error font-medium">This deal is under dispute</p>
            <p className="text-sm text-text-secondary mt-1">
              Please wait for resolution from support
            </p>
          </div>
        );

      case 'COMPLETED':
        return (
          <div className="bg-success/10 border border-success/20 rounded-lg p-4 text-center">
            <p className="text-success font-medium">Deal completed successfully!</p>
          </div>
        );

      case 'CANCELLED':
      case 'REFUNDED':
        return (
          <div className="bg-bg-card border border-border rounded-lg p-4 text-center">
            <p className="text-text-secondary">
              {status === 'REFUNDED' ? 'Payment was refunded' : 'Deal was cancelled'}
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  return <div className="mt-6">{renderActions()}</div>;
}
