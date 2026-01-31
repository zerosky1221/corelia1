import { Shield, CheckCircle } from 'lucide-react';
import { useTheme } from '../../../contexts/ThemeContext';
import { DealData } from '../DealBuilder';

interface Props {
  data: Partial<DealData>;
  onUpdate: (data: Partial<DealData>) => void;
  onNext: () => void;
  onBack: () => void;
}

export function EscrowSetupStep({ data, onNext, onBack }: Props) {
  const { colors } = useTheme();

  const conditions = [
    {
      title: 'Buyer confirms delivery',
      description: 'Buyer must confirm receipt and satisfaction',
    },
    {
      title: 'Seller confirms shipment',
      description: 'Seller must provide proof of shipment',
    },
    {
      title: 'Dispute resolution period',
      description: `${data.inspectionPeriod}-day inspection period for dispute filing`,
    },
  ];

  return (
    <div className="min-h-screen pb-8" style={{ backgroundColor: colors.background }}>
      {/* Header */}
      <div className="px-6 pt-12 text-center safe-area-top">
        <div
          className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
          style={{ backgroundColor: colors.surface }}
        >
          <Shield className="w-10 h-10" style={{ color: colors.success }} strokeWidth={1.5} />
        </div>

        <h1
          className="text-3xl mb-2"
          style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
        >
          Escrow Setup
        </h1>
        <p style={{ color: colors.textSecondary }}>
          Configure escrow protection
        </p>
      </div>

      <div className="px-6 py-8 space-y-6">
        {/* Escrow Amount */}
        <div
          className="rounded-xl p-6 border"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <p className="text-sm uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
            Escrow Amount
          </p>
          <p
            className="text-4xl"
            style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
          >
            ${data.totalAmount?.toLocaleString()}.00
          </p>
        </div>

        {/* Release Conditions */}
        <div>
          <h3 className="text-sm uppercase tracking-wider mb-4" style={{ color: colors.textSecondary }}>
            Release Conditions
          </h3>
          <div className="space-y-3">
            {conditions.map((condition, i) => (
              <div
                key={i}
                className="rounded-xl p-4 border flex items-start gap-4"
                style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
              >
                <CheckCircle className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: colors.success }} />
                <div>
                  <p className="font-medium mb-1" style={{ color: colors.text }}>
                    {condition.title}
                  </p>
                  <p className="text-sm" style={{ color: colors.textSecondary }}>
                    {condition.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Info */}
        <div
          className="rounded-xl p-4"
          style={{ backgroundColor: colors.surface }}
        >
          <p className="text-sm leading-relaxed" style={{ color: colors.textSecondary }}>
            Funds will be held in a secure escrow account until all conditions are met.
            Both parties will receive notifications at each step of the process.
          </p>
        </div>

        {/* Actions */}
        <div className="pt-4 space-y-3">
          <button
            onClick={onNext}
            className="w-full py-4 rounded-xl font-medium"
            style={{ backgroundColor: colors.primary, color: colors.background }}
          >
            Initialize Escrow
          </button>
          <button
            onClick={onBack}
            className="w-full py-3 text-center"
            style={{ color: colors.textSecondary }}
          >
            Back
          </button>
        </div>
      </div>
    </div>
  );
}
