import { useState } from 'react';
import { ArrowLeft, CheckCircle, Loader2 } from 'lucide-react';
import { useTheme } from '../../../contexts/ThemeContext';
import { useAuthStore } from '../../../store/authStore';
import { DealData } from '../DealBuilder';
import { dealsApi } from '../../../api/deals.api';

interface Props {
  data: Partial<DealData>;
  onUpdate: (data: Partial<DealData>) => void;
  onNext: () => void;
  onBack: () => void;
}

export function ReviewCreateStep({ data, onUpdate, onNext, onBack }: Props) {
  const { colors } = useTheme();
  const { user } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreateDeal = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      const createData = {
        assetId: data.assetId,
        price: data.dealPrice || data.estimatedValue || 0,
        useEscrow: data.useEscrow !== false,
        deliveryTerms: data.deliveryTerms || '',
        inspectionPeriod: data.inspectionPeriod || 3,
        role: data.role || 'buyer',
        counterpartyEmail: data.counterpartyEmail,
        customAssetName: data.assetName,
        customAssetType: data.assetType,
        customDescription: data.description,
        customImages: data.images || [],
      };

      const response = await dealsApi.createDeal(createData);

      // Save deal ID and proceed to next step
      onUpdate({ dealId: response.id });
      onNext();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || err.message || 'Failed to create deal');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pb-8" style={{ backgroundColor: colors.background }}>
      {/* Header */}
      <div className="px-6 pt-6 safe-area-top">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm mb-6"
          style={{ color: colors.textSecondary }}
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>Back</span>
        </button>

        <h1
          className="text-3xl mb-2"
          style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
        >
          Review & Create
        </h1>
        <p style={{ color: colors.textSecondary }}>
          Review deal details before creating
        </p>
      </div>

      <div className="px-6 py-6 space-y-6">
        {/* Asset Information */}
        <div>
          <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
            Asset Information
          </h3>
          <div
            className="rounded-xl p-5 border space-y-3"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            <div>
              <p className="text-xs mb-1" style={{ color: colors.textSecondary }}>Asset Name</p>
              <p style={{ color: colors.text }}>{data.assetName || 'Custom Asset'}</p>
            </div>
            <div className="border-t" style={{ borderColor: colors.surfaceBorder }} />
            <div>
              <p className="text-xs mb-1" style={{ color: colors.textSecondary }}>Asset Type</p>
              <p className="capitalize" style={{ color: colors.text }}>{data.assetType}</p>
            </div>
            <div className="border-t" style={{ borderColor: colors.surfaceBorder }} />
            <div>
              <p className="text-xs mb-1" style={{ color: colors.textSecondary }}>Estimated Value</p>
              <p
                className="text-xl"
                style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
              >
                ${data.estimatedValue?.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Parties */}
        <div>
          <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
            Parties
          </h3>
          <div
            className="rounded-xl p-5 border space-y-3"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            <div>
              <p className="text-xs mb-1" style={{ color: colors.textSecondary }}>
                {data.role === 'buyer' ? 'Buyer' : 'Seller'}
              </p>
              <p style={{ color: colors.text }}>
                {user?.firstName || 'User'}{user?.lastName ? ` ${user.lastName}` : ''}
                {user?.username ? ` (@${user.username})` : ''} (You)
              </p>
            </div>
            <div className="border-t" style={{ borderColor: colors.surfaceBorder }} />
            <div>
              <p className="text-xs mb-1" style={{ color: colors.textSecondary }}>
                {data.role === 'buyer' ? 'Seller' : 'Buyer'}
              </p>
              <p style={{ color: colors.text }}>
                {data.counterpartyEmail || 'Invitation pending'}
              </p>
            </div>
          </div>
        </div>

        {/* Terms */}
        <div>
          <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
            Terms
          </h3>
          <div
            className="rounded-xl p-5 border space-y-3"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            <div>
              <p className="text-xs mb-1" style={{ color: colors.textSecondary }}>Deal Price</p>
              <p
                className="text-xl"
                style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
              >
                ${data.dealPrice?.toLocaleString()}.00
              </p>
            </div>
            <div className="border-t" style={{ borderColor: colors.surfaceBorder }} />
            <div className="flex items-center justify-between">
              <p className="text-sm" style={{ color: colors.textSecondary }}>Use Escrow Protection</p>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4" style={{ color: colors.success }} />
                <span style={{ color: colors.success }}>
                  {data.useEscrow ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            </div>
            <div className="border-t" style={{ borderColor: colors.surfaceBorder }} />
            <div>
              <p className="text-xs mb-1" style={{ color: colors.textSecondary }}>Inspection Period</p>
              <p style={{ color: colors.text }}>{data.inspectionPeriod} days</p>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div
            className="p-4 rounded-xl"
            style={{ backgroundColor: `${colors.error}20`, color: colors.error }}
          >
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="pt-4 space-y-3">
          <button
            onClick={handleCreateDeal}
            disabled={isSubmitting}
            className="w-full py-4 rounded-xl font-medium flex items-center justify-center gap-2"
            style={{
              backgroundColor: isSubmitting ? colors.textSecondary : colors.primary,
              color: colors.background,
            }}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Creating Deal...
              </>
            ) : (
              'Create Deal'
            )}
          </button>
          <button
            onClick={onBack}
            disabled={isSubmitting}
            className="w-full py-4 rounded-xl font-medium border"
            style={{
              backgroundColor: colors.surface,
              color: colors.text,
              borderColor: colors.surfaceBorder
            }}
          >
            Save as Draft
          </button>
        </div>
      </div>
    </div>
  );
}
