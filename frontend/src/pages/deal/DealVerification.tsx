import { useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Clock, CheckCircle, Circle } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

interface VerificationStep {
  id: string;
  title: string;
  description: string;
  timestamp?: string;
  status: 'completed' | 'in_progress' | 'pending';
}

export function DealVerification() {
  useParams();
  const { colors } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { asset, fees } = location.state || {};

  const [steps] = useState<VerificationStep[]>([
    { id: 'offer', title: 'Offer Submitted', description: '', status: 'completed', timestamp: 'Jan 10, 2:45 PM' },
    { id: 'identity', title: 'Identity Verification', description: '', status: 'completed', timestamp: 'Jan 10, 2:47 PM' },
    { id: 'funds', title: 'Funds Reserved', description: '', status: 'completed', timestamp: 'Jan 10, 2:48 PM' },
    { id: 'seller', title: 'Seller Review', description: 'In progress', status: 'in_progress' },
    { id: 'final', title: 'Final Confirmation', description: 'Pending', status: 'pending' },
  ]);

  const dealId = `DL-${Math.floor(Math.random() * 90000) + 10000}`;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5" style={{ color: colors.success }} />;
      case 'in_progress':
        return <Circle className="w-5 h-5" style={{ color: colors.primary }} />;
      default:
        return <Circle className="w-5 h-5" style={{ color: colors.surfaceBorder }} />;
    }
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
          Verification
        </h1>
        <p style={{ color: colors.textSecondary }}>
          Deal #{dealId}
        </p>
      </div>

      <div className="px-6 py-6 space-y-6">
        {/* Status Banner */}
        <div
          className="rounded-xl p-5 border"
          style={{ backgroundColor: `${colors.primary}10`, borderColor: colors.primary }}
        >
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 mt-0.5" style={{ color: colors.primary }} />
            <div>
              <p className="font-medium mb-1" style={{ color: colors.primary }}>
                Awaiting Seller Response
              </p>
              <p className="text-sm" style={{ color: colors.textSecondary }}>
                Your offer has been sent to the seller. You will be notified when they respond. This typically takes 1-3 business days.
              </p>
            </div>
          </div>
        </div>

        {/* Progress Steps */}
        <div>
          <h3 className="text-sm uppercase tracking-wider mb-4" style={{ color: colors.textSecondary }}>
            Progress
          </h3>
          <div
            className="rounded-xl p-5 border relative"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            {/* Progress Line */}
            <div
              className="absolute left-9 top-8 bottom-8 w-0.5"
              style={{ backgroundColor: colors.surfaceBorder }}
            />

            <div className="space-y-6">
              {steps.map((step) => (
                <div key={step.id} className="flex items-start gap-4 relative">
                  <div className="z-10 bg-inherit">
                    {getStatusIcon(step.status)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p
                        className="font-medium"
                        style={{
                          color: step.status === 'pending' ? colors.textSecondary : colors.text
                        }}
                      >
                        {step.title}
                      </p>
                    </div>
                    <p className="text-sm" style={{ color: colors.textSecondary }}>
                      {step.timestamp || step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div>
          <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
            Summary
          </h3>
          <div
            className="rounded-xl p-5 border space-y-3"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            <div className="flex justify-between">
              <span style={{ color: colors.textSecondary }}>Asset</span>
              <span style={{ color: colors.text }}>{asset?.title || 'Digital Asset'}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: colors.textSecondary }}>Your Offer</span>
              <span style={{ color: colors.text }}>${fees?.assetValue?.toLocaleString() || '1,000'}.00</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: colors.textSecondary }}>Total with Fees</span>
              <span style={{ color: colors.text }}>${fees?.total?.toLocaleString() || '1,453'}.00</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4">
          <button
            onClick={() => navigate('/')}
            className="w-full py-4 rounded-xl font-medium border"
            style={{
              backgroundColor: colors.surface,
              color: colors.text,
              borderColor: colors.surfaceBorder
            }}
          >
            Return to Home
          </button>
        </div>
      </div>
    </div>
  );
}
