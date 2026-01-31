import { useState, useEffect } from 'react';
import { Loader2, Copy, ExternalLink, CheckCircle } from 'lucide-react';
import { useTheme } from '../../../contexts/ThemeContext';
import { DealData } from '../DealBuilder';

interface Props {
  data: Partial<DealData>;
  onComplete: () => void;
}

export function BlockchainConfirmStep({ data, onComplete }: Props) {
  const { colors } = useTheme();
  const [status, setStatus] = useState<'pending' | 'confirmed'>('pending');
  const [txHash] = useState('0x7f9fade1c0d57a7af66ab4ead79fade1c0d57a7af66ab4ead7c2c2eb7b11a91385');
  const dealId = `DL-${Math.floor(Math.random() * 90000) + 10000}`;

  useEffect(() => {
    // Simulate blockchain confirmation
    const timer = setTimeout(() => {
      setStatus('confirmed');
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const copyHash = () => {
    navigator.clipboard.writeText(txHash);
  };

  return (
    <div className="min-h-screen pb-8" style={{ backgroundColor: colors.background }}>
      {/* Header */}
      <div className="px-6 pt-12 text-center safe-area-top">
        <div
          className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
          style={{ backgroundColor: colors.surface }}
        >
          {status === 'pending' ? (
            <Loader2 className="w-10 h-10 animate-spin" style={{ color: colors.primary }} />
          ) : (
            <CheckCircle className="w-10 h-10" style={{ color: colors.success }} />
          )}
        </div>

        <h1
          className="text-3xl mb-2"
          style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
        >
          Blockchain Confirmation
        </h1>
        <p style={{ color: colors.textSecondary }}>
          Recording transaction on blockchain
        </p>
      </div>

      <div className="px-6 py-8 space-y-6">
        {/* Status */}
        <div
          className="rounded-xl p-4 text-center"
          style={{ backgroundColor: colors.surface }}
        >
          <span
            className="text-sm font-medium uppercase tracking-wider"
            style={{ color: status === 'pending' ? colors.primary : colors.success }}
          >
            {status === 'pending' ? 'PENDING' : 'CONFIRMED'}
          </span>
          <p className="text-xs mt-1" style={{ color: colors.textSecondary }}>
            {status === 'pending' ? 'Estimated time: 30-60 seconds' : 'Transaction confirmed'}
          </p>
        </div>

        {/* Transaction Hash */}
        <div>
          <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
            Transaction Hash
          </h3>
          <div
            className="rounded-xl p-4 border"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <p className="text-sm font-mono break-all" style={{ color: colors.text }}>
                {txHash}
              </p>
              <button onClick={copyHash}>
                <Copy className="w-5 h-5 flex-shrink-0" style={{ color: colors.textSecondary }} />
              </button>
            </div>
            <button
              className="flex items-center gap-2 text-sm"
              style={{ color: colors.primary }}
            >
              <ExternalLink className="w-4 h-4" />
              <span>View on Explorer</span>
            </button>
          </div>
        </div>

        {/* Info */}
        <div
          className="rounded-xl p-4"
          style={{ backgroundColor: colors.surface }}
        >
          <p className="text-sm" style={{ color: colors.textSecondary }}>
            This transaction is being recorded as an immutable blockchain entry
          </p>
        </div>

        {/* Deal Information */}
        <div>
          <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
            Deal Information
          </h3>
          <div
            className="rounded-xl p-5 border space-y-3"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            <div className="flex justify-between">
              <span style={{ color: colors.textSecondary }}>Deal ID</span>
              <span style={{ color: colors.text }}>#{dealId}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: colors.textSecondary }}>Amount</span>
              <span style={{ color: colors.text }}>${data.totalAmount?.toLocaleString()}.00</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: colors.textSecondary }}>State</span>
              <span style={{ color: colors.success }}>Locked in Escrow</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 space-y-3">
          <button
            onClick={onComplete}
            disabled={status === 'pending'}
            className="w-full py-4 rounded-xl font-medium disabled:opacity-50"
            style={{ backgroundColor: colors.primary, color: colors.background }}
          >
            {status === 'pending' ? 'Processing...' : 'Complete'}
          </button>
        </div>
      </div>
    </div>
  );
}
