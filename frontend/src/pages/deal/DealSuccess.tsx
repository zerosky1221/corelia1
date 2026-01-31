import { useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

export function DealSuccess() {
  const { colors } = useTheme();
  const navigate = useNavigate();

  const dealInfo = {
    id: `DL-${Math.floor(Math.random() * 90000) + 10000}`,
    amount: 43290,
    status: 'In Escrow',
    expectedDelivery: 'Jan 17, 2026',
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 py-12"
      style={{ backgroundColor: colors.background }}
    >
      {/* Success Icon */}
      <div
        className="w-24 h-24 rounded-full flex items-center justify-center mb-8"
        style={{ backgroundColor: colors.surface }}
      >
        <CheckCircle className="w-12 h-12" style={{ color: colors.success }} strokeWidth={1.5} />
      </div>

      {/* Title */}
      <h1
        className="text-3xl text-center mb-4"
        style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
      >
        Deal Confirmed
      </h1>

      {/* Description */}
      <p className="text-center mb-8 max-w-xs" style={{ color: colors.textSecondary }}>
        Your transaction has been securely processed and funds are now held in escrow.
        Both parties will receive detailed confirmation.
      </p>

      {/* Deal Info */}
      <div
        className="w-full max-w-sm rounded-xl p-6 border mb-8"
        style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
      >
        <div className="space-y-4">
          <div className="flex justify-between">
            <span style={{ color: colors.textSecondary }}>Transaction ID</span>
            <span style={{ color: colors.text }}>#{dealInfo.id}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: colors.textSecondary }}>Amount</span>
            <span style={{ color: colors.text }}>${dealInfo.amount.toLocaleString()}.00</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: colors.textSecondary }}>Status</span>
            <span style={{ color: colors.success }}>{dealInfo.status}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: colors.textSecondary }}>Expected Delivery</span>
            <span style={{ color: colors.text }}>{dealInfo.expectedDelivery}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="w-full max-w-sm space-y-3">
        <button
          onClick={() => navigate('/')}
          className="w-full py-4 rounded-xl font-medium"
          style={{ backgroundColor: colors.primary, color: colors.background }}
        >
          Return to Home
        </button>
        <button
          onClick={() => navigate(`/deal/${dealInfo.id}`)}
          className="w-full py-3 text-center"
          style={{ color: colors.textSecondary }}
        >
          View Transaction Details
        </button>
      </div>
    </div>
  );
}
