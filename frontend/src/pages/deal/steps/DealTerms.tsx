import { ArrowLeft, DollarSign } from 'lucide-react';
import { useTheme } from '../../../contexts/ThemeContext';
import { calculateFees } from '../../../constants/fees';
import { DealData } from '../DealBuilder';

interface Props {
  data: Partial<DealData>;
  onUpdate: (data: Partial<DealData>) => void;
  onNext: () => void;
  onBack: () => void;
}

export function DealTermsStep({ data, onUpdate, onNext, onBack }: Props) {
  const { colors } = useTheme();

  const handlePriceChange = (value: string) => {
    const price = parseFloat(value) || 0;
    const fees = calculateFees(price);
    onUpdate({
      dealPrice: price,
      platformFee: fees.platformFee,
      escrowFee: data.useEscrow ? fees.escrowFee : 0,
      totalAmount: data.useEscrow ? fees.total : price + fees.platformFee,
    });
  };

  const handleEscrowToggle = (enabled: boolean) => {
    const fees = calculateFees(data.dealPrice || 0);
    onUpdate({
      useEscrow: enabled,
      escrowFee: enabled ? fees.escrowFee : 0,
      totalAmount: enabled ? fees.total : (data.dealPrice || 0) + fees.platformFee,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext();
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background }}>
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
          Deal Terms
        </h1>
        <p style={{ color: colors.textSecondary }}>
          Define transaction terms
        </p>
      </div>

      <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
        {/* Deal Price */}
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
            Deal Price
          </label>
          <div className="relative">
            <DollarSign
              className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
              style={{ color: colors.textSecondary }}
            />
            <input
              type="number"
              value={data.dealPrice || ''}
              onChange={(e) => handlePriceChange(e.target.value)}
              placeholder="0.00"
              className="w-full pl-12 pr-4 py-4 rounded-xl border-0"
              style={{ backgroundColor: colors.surface, color: colors.text }}
              required
              min="1"
              step="0.01"
            />
          </div>
        </div>

        {/* Escrow Toggle */}
        <div>
          <label className="block text-sm font-medium mb-3" style={{ color: colors.text }}>
            Use Escrow Protection
          </label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => handleEscrowToggle(true)}
              className="flex-1 py-4 rounded-xl font-medium transition-colors"
              style={{
                backgroundColor: data.useEscrow ? colors.primary : colors.surface,
                color: data.useEscrow ? colors.background : colors.text,
              }}
            >
              Enabled
            </button>
            <button
              type="button"
              onClick={() => handleEscrowToggle(false)}
              className="flex-1 py-4 rounded-xl font-medium transition-colors"
              style={{
                backgroundColor: !data.useEscrow ? colors.primary : colors.surface,
                color: !data.useEscrow ? colors.background : colors.text,
              }}
            >
              Disabled
            </button>
          </div>
        </div>

        {/* Delivery Terms */}
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
            Delivery Terms
          </label>
          <textarea
            value={data.deliveryTerms || ''}
            onChange={(e) => onUpdate({ deliveryTerms: e.target.value })}
            placeholder="Describe delivery or transfer method..."
            rows={3}
            className="w-full px-4 py-4 rounded-xl border-0 resize-none"
            style={{ backgroundColor: colors.surface, color: colors.text }}
          />
        </div>

        {/* Inspection Period */}
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
            Inspection Period
          </label>
          <div className="flex items-center gap-3">
            <input
              type="number"
              value={data.inspectionPeriod || 3}
              onChange={(e) => onUpdate({ inspectionPeriod: parseInt(e.target.value) })}
              className="flex-1 px-4 py-4 rounded-xl border-0"
              style={{ backgroundColor: colors.surface, color: colors.text }}
              min="1"
              max="30"
            />
            <span style={{ color: colors.textSecondary }}>days</span>
          </div>
        </div>

        {/* Fee Summary */}
        {(data.dealPrice || 0) > 0 && (
          <div
            className="rounded-xl p-5 border space-y-3"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            <div className="flex justify-between">
              <span style={{ color: colors.textSecondary }}>Asset Value</span>
              <span style={{ color: colors.text }}>${data.dealPrice?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: colors.textSecondary }}>Platform Fee (2%)</span>
              <span style={{ color: colors.text }}>${data.platformFee?.toFixed(2)}</span>
            </div>
            {data.useEscrow && (
              <div className="flex justify-between">
                <span style={{ color: colors.textSecondary }}>Escrow Service</span>
                <span style={{ color: colors.text }}>${data.escrowFee?.toFixed(2)}</span>
              </div>
            )}
            <div
              className="flex justify-between pt-3 border-t font-semibold"
              style={{ borderColor: colors.surfaceBorder }}
            >
              <span style={{ color: colors.text }}>Total</span>
              <span style={{ color: colors.text }}>${data.totalAmount?.toFixed(2)}</span>
            </div>
          </div>
        )}

        {/* Submit */}
        <div className="pt-4">
          <button
            type="submit"
            className="w-full py-4 rounded-xl font-medium"
            style={{ backgroundColor: colors.primary, color: colors.background }}
          >
            Continue
          </button>
          <button
            type="button"
            onClick={onBack}
            className="w-full py-3 text-center mt-3"
            style={{ color: colors.textSecondary }}
          >
            Back
          </button>
        </div>
      </form>
    </div>
  );
}
