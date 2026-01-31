import { useNavigate } from 'react-router-dom';
import { Shield, CheckCircle, Clock, XCircle, FileText, Home } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { useTheme } from '../contexts/ThemeContext';
import { useAuthStore } from '../store/authStore';

const verificationSteps = [
  {
    id: 'wallet',
    title: 'Connect Wallet',
    description: 'Link your TON wallet',
    icon: Shield,
    points: 20,
  },
  {
    id: 'identity',
    title: 'Identity Document',
    description: 'Passport or ID card',
    icon: FileText,
    points: 20,
  },
  {
    id: 'address',
    title: 'Proof of Address',
    description: 'Utility bill or bank statement',
    icon: Home,
    points: 20,
  },
];

export function Verification() {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const { user, isWalletConnected } = useAuthStore();

  const getStepStatus = (stepId: string) => {
    if (stepId === 'wallet') {
      return isWalletConnected ? 'completed' : 'pending';
    }

    const doc = user?.documents?.find(d => {
      if (stepId === 'identity') return ['passport', 'id_card', 'driver_license'].includes(d.type);
      if (stepId === 'address') return ['utility_bill', 'bank_statement'].includes(d.type);
      return false;
    });

    if (!doc) return 'pending';
    return doc.status === 'approved' ? 'completed' : doc.status;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5" style={{ color: colors.success }} />;
      case 'pending':
        return <Clock className="w-5 h-5" style={{ color: colors.textSecondary }} />;
      case 'rejected':
        return <XCircle className="w-5 h-5" style={{ color: colors.error }} />;
      default:
        return null;
    }
  };

  const handleStepClick = (stepId: string) => {
    if (stepId === 'wallet') {
      navigate('/wallet/connect');
    } else {
      navigate(`/verification/${stepId}`);
    }
  };

  return (
    <Layout showBack title="Verification" showNav={false}>
      <div className="px-6 py-4">
        {/* Trust Score Card */}
        <div
          className="rounded-xl p-6 border mb-6"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <div className="flex items-center justify-between mb-4">
            <span style={{ color: colors.text }}>Trust Score</span>
            <span
              className="text-3xl font-semibold"
              style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
            >
              {user?.trustScore || 0}
            </span>
          </div>
          <div
            className="w-full h-3 rounded-full overflow-hidden mb-2"
            style={{ backgroundColor: colors.surfaceBorder }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${user?.trustScore || 0}%`,
                backgroundColor: colors.success
              }}
            />
          </div>
          <div className="flex justify-between text-xs" style={{ color: colors.textSecondary }}>
            <span>Level {user?.verificationLevel || 0}</span>
            <span>{user?.trustScore || 0}/100</span>
          </div>
        </div>

        {/* Level Benefits */}
        <div className="mb-6">
          <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
            Verification Levels
          </h3>
          <div className="space-y-2">
            {[
              { level: 1, name: 'Basic', limit: '$1,000/deal', score: 30 },
              { level: 2, name: 'Verified', limit: '$10,000/deal', score: 60 },
              { level: 3, name: 'Premium', limit: 'Unlimited', score: 90 },
            ].map((tier) => (
              <div
                key={tier.level}
                className="rounded-xl p-4 border flex items-center justify-between"
                style={{
                  backgroundColor: (user?.verificationLevel || 0) >= tier.level
                    ? `${colors.success}10`
                    : colors.surface,
                  borderColor: (user?.verificationLevel || 0) >= tier.level
                    ? colors.success
                    : colors.surfaceBorder
                }}
              >
                <div>
                  <p className="font-medium" style={{ color: colors.text }}>
                    Level {tier.level}: {tier.name}
                  </p>
                  <p className="text-xs" style={{ color: colors.textSecondary }}>
                    {tier.limit}
                  </p>
                </div>
                <span className="text-sm" style={{ color: colors.textSecondary }}>
                  {tier.score}+ pts
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Verification Steps */}
        <div>
          <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
            Complete Steps
          </h3>
          <div className="space-y-3">
            {verificationSteps.map((step) => {
              const status = getStepStatus(step.id);
              const Icon = step.icon;

              return (
                <button
                  key={step.id}
                  onClick={() => handleStepClick(step.id)}
                  disabled={status === 'completed'}
                  className="w-full rounded-xl p-5 border flex items-center justify-between text-left"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: status === 'completed' ? colors.success : colors.surfaceBorder,
                    opacity: status === 'completed' ? 0.7 : 1
                  }}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center"
                      style={{
                        backgroundColor: status === 'completed'
                          ? `${colors.success}20`
                          : `${colors.primary}20`
                      }}
                    >
                      <Icon
                        className="w-5 h-5"
                        style={{
                          color: status === 'completed' ? colors.success : colors.primary
                        }}
                      />
                    </div>
                    <div>
                      <p style={{ color: colors.text }}>{step.title}</p>
                      <p className="text-sm" style={{ color: colors.textSecondary }}>
                        {step.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm" style={{ color: colors.success }}>
                      +{step.points}
                    </span>
                    {getStatusIcon(status)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Layout>
  );
}
