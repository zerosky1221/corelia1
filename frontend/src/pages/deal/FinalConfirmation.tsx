import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, CheckCircle, FileText, CreditCard } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuthStore } from '../../store/authStore';

export function FinalConfirmation() {
  useParams();
  const { colors } = useTheme();
  const navigate = useNavigate();
  const { user, isWalletConnected } = useAuthStore();

  const [agreedToAllTerms, setAgreedToAllTerms] = useState(false);

  // Get user display name
  const getUserDisplayName = () => {
    if (user?.firstName) {
      return `${user.firstName}${user.lastName ? ` ${user.lastName}` : ''}`;
    }
    return user?.username ? `@${user.username}` : 'User';
  };

  // Demo data - in production would come from state/API
  const deal = {
    asset: 'Digital Asset — Premium',
    seller: getUserDisplayName(),
    sellerVerified: (user?.verificationLevel || 0) >= 2,
    assetValue: 42000,
    platformFee: 840,
    escrowFee: 450,
    total: 43290,
    paymentSource: isWalletConnected ? 'TON Wallet Connected' : 'No payment method linked',
    paymentVerified: isWalletConnected,
  };

  const handleConfirm = () => {
    navigate('/deal/success');
  };

  return (
    <div className="min-h-screen pb-8" style={{ backgroundColor: colors.background }}>
      {/* Header */}
      <div className="px-6 pt-6 safe-area-top">
        <button
          onClick={() => navigate(-1)}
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
          Final Confirmation
        </h1>
        <p style={{ color: colors.textSecondary }}>
          Review before proceeding
        </p>
      </div>

      <div className="px-6 py-6 space-y-6">
        {/* Protection Notice */}
        <div
          className="rounded-xl p-5 border"
          style={{ backgroundColor: `${colors.success}10`, borderColor: colors.success }}
        >
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 mt-0.5" style={{ color: colors.success }} />
            <div>
              <p className="font-medium mb-1" style={{ color: colors.success }}>
                Protected Transaction
              </p>
              <p className="text-sm" style={{ color: colors.textSecondary }}>
                Funds held in escrow until delivery confirmed. Full buyer protection active.
              </p>
            </div>
          </div>
        </div>

        {/* Transaction Details */}
        <div
          className="rounded-xl p-5 border space-y-4"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <p className="text-sm uppercase tracking-wider" style={{ color: colors.textSecondary }}>
            Transaction
          </p>

          <div>
            <p className="text-xs mb-1" style={{ color: colors.textSecondary }}>Asset</p>
            <p style={{ color: colors.text }}>{deal.asset}</p>
          </div>

          <div className="border-t pt-4" style={{ borderColor: colors.surfaceBorder }}>
            <p className="text-xs mb-1" style={{ color: colors.textSecondary }}>Seller</p>
            <div className="flex items-center gap-2">
              <p style={{ color: colors.text }}>{deal.seller}</p>
              {deal.sellerVerified && (
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: colors.success }}
                />
              )}
            </div>
          </div>

          <div className="border-t pt-4" style={{ borderColor: colors.surfaceBorder }}>
            <p className="text-xs mb-1" style={{ color: colors.textSecondary }}>Final Amount</p>
            <p
              className="text-3xl"
              style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
            >
              ${deal.total.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Breakdown */}
        <div
          className="rounded-xl p-5 border space-y-3"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <p className="text-sm uppercase tracking-wider" style={{ color: colors.textSecondary }}>
            Breakdown
          </p>

          <div className="flex justify-between">
            <span style={{ color: colors.textSecondary }}>Asset Value</span>
            <span style={{ color: colors.text }}>${deal.assetValue.toLocaleString()}.00</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: colors.textSecondary }}>Platform Fee</span>
            <span style={{ color: colors.text }}>${deal.platformFee.toLocaleString()}.00</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: colors.textSecondary }}>Escrow Service</span>
            <span style={{ color: colors.text }}>${deal.escrowFee.toLocaleString()}.00</span>
          </div>
          <div
            className="flex justify-between pt-3 border-t font-semibold"
            style={{ borderColor: colors.surfaceBorder }}
          >
            <span style={{ color: colors.text }}>Total</span>
            <span style={{ color: colors.text }}>${deal.total.toLocaleString()}.00</span>
          </div>
        </div>

        {/* Payment Source */}
        <div
          className="rounded-xl p-5 border"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <div className="flex items-center gap-3">
            <CreditCard className="w-5 h-5" style={{ color: colors.textSecondary }} />
            <div>
              <p className="text-xs mb-1" style={{ color: colors.textSecondary }}>Payment Source</p>
              <p style={{ color: colors.text }}>{deal.paymentSource}</p>
              <p className="text-xs" style={{ color: colors.success }}>
                Verified • Sufficient funds confirmed
              </p>
            </div>
          </div>
        </div>

        {/* Legal Agreement */}
        <button
          onClick={() => setAgreedToAllTerms(!agreedToAllTerms)}
          className="w-full rounded-xl p-5 border flex items-start gap-4 text-left"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <div
            className="w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5"
            style={{
              borderColor: agreedToAllTerms ? colors.primary : colors.surfaceBorder,
              backgroundColor: agreedToAllTerms ? colors.primary : 'transparent'
            }}
          >
            {agreedToAllTerms && <CheckCircle className="w-3 h-3" style={{ color: colors.background }} />}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <FileText className="w-4 h-4" style={{ color: colors.textSecondary }} />
              <p className="font-medium" style={{ color: colors.text }}>Legal Agreement</p>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: colors.textSecondary }}>
              By confirming this transaction, you agree to Corelia's Terms of Service, Escrow Policy, and Buyer Protection Terms. All sales are final.
            </p>
          </div>
        </button>

        {/* Actions */}
        <div className="pt-4 space-y-3">
          <button
            onClick={handleConfirm}
            disabled={!agreedToAllTerms}
            className="w-full py-4 rounded-xl font-medium disabled:opacity-50"
            style={{ backgroundColor: colors.primary, color: colors.background }}
          >
            Confirm Transaction
          </button>
          <button
            onClick={() => navigate(-1)}
            className="w-full py-4 rounded-xl font-medium border"
            style={{
              backgroundColor: colors.surface,
              color: colors.text,
              borderColor: colors.surfaceBorder
            }}
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
