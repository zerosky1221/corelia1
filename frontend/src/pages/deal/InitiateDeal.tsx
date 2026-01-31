import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuthStore } from '../../store/authStore';
import { calculateFees, getUserLevel } from '../../constants/fees';
import { assetsApi } from '../../api/assets.api';

export function InitiateDeal() {
  const { assetId } = useParams();
  const { colors } = useTheme();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [asset, setAsset] = useState<{ title?: string; category?: string; price?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [offerAmount, setOfferAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'bank' | 'wire'>('bank');
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  useEffect(() => {
    loadAsset();
  }, [assetId]);

  const loadAsset = async () => {
    try {
      const data = await assetsApi.getAssetById(assetId!);
      setAsset(data);
      setOfferAmount(String(parseFloat(data.price || '0')));
    } catch (error) {
      console.error('Failed to load asset:', error);
      // Use demo data
      setAsset({ title: 'Demo Asset', category: 'Digital', price: '1000' });
      setOfferAmount('1000');
    } finally {
      setLoading(false);
    }
  };

  const fees = calculateFees(
    parseFloat(offerAmount) || 0,
    getUserLevel(user?.monthlyVolume || 0)
  );

  const handleSubmit = () => {
    if (!agreedToTerms) return;
    navigate(`/deal/${assetId}/verification`, {
      state: { asset, fees, paymentMethod }
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background }}>
        <div className="animate-pulse" style={{ color: colors.textSecondary }}>Loading...</div>
      </div>
    );
  }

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
          Initiate Deal
        </h1>
        <p style={{ color: colors.textSecondary }}>
          {asset?.title} — {asset?.category}
        </p>
      </div>

      <div className="px-6 py-6 space-y-6">
        {/* Fee Breakdown */}
        <div
          className="rounded-xl p-5 border space-y-3"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <div className="flex justify-between">
            <span style={{ color: colors.textSecondary }}>Asset Value</span>
            <span style={{ color: colors.text }}>${fees.assetValue.toLocaleString()}.00</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: colors.textSecondary }}>Platform Fee ({fees.platformFeePercent}%)</span>
            <span style={{ color: colors.text }}>${fees.platformFee.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: colors.textSecondary }}>Escrow Service</span>
            <span style={{ color: colors.text }}>${fees.escrowFee.toLocaleString()}</span>
          </div>
          <div
            className="flex justify-between pt-3 border-t font-semibold"
            style={{ borderColor: colors.surfaceBorder }}
          >
            <span style={{ color: colors.text }}>Total Amount</span>
            <span
              className="text-xl"
              style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
            >
              ${fees.total.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Your Offer */}
        <div>
          <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
            Your Offer
          </h3>
          <div className="relative">
            <span
              className="absolute left-4 top-1/2 -translate-y-1/2 text-lg"
              style={{ color: colors.textSecondary }}
            >
              $
            </span>
            <input
              type="number"
              value={offerAmount}
              onChange={(e) => setOfferAmount(e.target.value)}
              className="w-full pl-10 pr-4 py-5 rounded-xl border-0 text-2xl"
              style={{
                backgroundColor: colors.surface,
                color: colors.text,
                fontFamily: 'Fraunces, serif'
              }}
            />
          </div>
          <p className="text-sm mt-2" style={{ color: colors.textSecondary }}>
            Seller may accept, counter, or decline your offer
          </p>
        </div>

        {/* Payment Method */}
        <div>
          <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
            Payment Method
          </h3>
          <div className="space-y-3">
            <button
              onClick={() => setPaymentMethod('bank')}
              className="w-full rounded-xl p-5 border flex items-center justify-between text-left"
              style={{
                backgroundColor: colors.surface,
                borderColor: paymentMethod === 'bank' ? colors.primary : colors.surfaceBorder
              }}
            >
              <div>
                <p className="font-medium" style={{ color: colors.text }}>Bank Account</p>
                <p className="text-sm" style={{ color: colors.textSecondary }}>
                  ••••5847 — Verified
                </p>
              </div>
              {paymentMethod === 'bank' && (
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: colors.primary }}
                />
              )}
            </button>

            <button
              onClick={() => setPaymentMethod('wire')}
              className="w-full rounded-xl p-5 border flex items-center justify-between text-left"
              style={{
                backgroundColor: colors.surface,
                borderColor: paymentMethod === 'wire' ? colors.primary : colors.surfaceBorder
              }}
            >
              <div>
                <p className="font-medium" style={{ color: colors.text }}>Wire Transfer</p>
                <p className="text-sm" style={{ color: colors.textSecondary }}>
                  2-3 business days
                </p>
              </div>
              {paymentMethod === 'wire' && (
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: colors.primary }}
                />
              )}
            </button>
          </div>
        </div>

        {/* Terms Agreement */}
        <button
          onClick={() => setAgreedToTerms(!agreedToTerms)}
          className="w-full rounded-xl p-5 border flex items-start gap-4 text-left"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <div
            className="w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5"
            style={{
              borderColor: agreedToTerms ? colors.primary : colors.surfaceBorder,
              backgroundColor: agreedToTerms ? colors.primary : 'transparent'
            }}
          >
            {agreedToTerms && <CheckCircle className="w-3 h-3" style={{ color: colors.background }} />}
          </div>
          <div>
            <p className="font-medium mb-1" style={{ color: colors.text }}>
              I agree to the terms
            </p>
            <p className="text-sm leading-relaxed" style={{ color: colors.textSecondary }}>
              I understand that funds will be held in escrow until delivery is confirmed. All sales are final.
            </p>
          </div>
        </button>

        {/* Actions */}
        <div className="pt-4 space-y-3">
          <button
            onClick={handleSubmit}
            disabled={!agreedToTerms}
            className="w-full py-4 rounded-xl font-medium disabled:opacity-50"
            style={{ backgroundColor: colors.primary, color: colors.background }}
          >
            Submit Offer
          </button>
          <button
            onClick={() => navigate(-1)}
            className="w-full py-3 text-center"
            style={{ color: colors.textSecondary }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
