import { Plus, Shield, FileText, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { BottomNav } from '../components/layout/BottomNav';

export function NewDealEntryScreen() {
  const { colors } = useTheme();
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6 pb-24"
      style={{ backgroundColor: colors.background }}
    >
      <div className="max-w-md w-full">
        {/* Icon */}
        <div className="flex justify-center mb-8">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center"
            style={{ backgroundColor: colors.surface }}
          >
            <Plus className="w-10 h-10" style={{ color: colors.primary }} strokeWidth={1.5} />
          </div>
        </div>

        {/* Title */}
        <h1
          className="text-3xl text-center mb-4"
          style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
        >
          Start a New Transaction
        </h1>

        {/* Description */}
        <p
          className="text-sm text-center mb-10 leading-relaxed"
          style={{ color: colors.textSecondary }}
        >
          Create secure peer-to-peer deals for digital and real assets with built-in escrow protection.
        </p>

        {/* Features */}
        <div className="space-y-3 mb-10">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: colors.success }} strokeWidth={1.5} />
            <div>
              <p className="text-sm mb-1" style={{ color: colors.text }}>Escrow Protection</p>
              <p className="text-xs leading-relaxed" style={{ color: colors.textSecondary }}>
                Funds held securely until both parties confirm
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: colors.primary }} strokeWidth={1.5} />
            <div>
              <p className="text-sm mb-1" style={{ color: colors.text }}>Smart Contracts</p>
              <p className="text-xs leading-relaxed" style={{ color: colors.textSecondary }}>
                Automated execution based on predefined terms
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: colors.primary }} strokeWidth={1.5} />
            <div>
              <p className="text-sm mb-1" style={{ color: colors.text }}>Quick Setup</p>
              <p className="text-xs leading-relaxed" style={{ color: colors.textSecondary }}>
                Create and send deal invitations in minutes
              </p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={() => navigate('/asset/create')}
          className="w-full rounded-xl py-4 mb-4"
          style={{ backgroundColor: colors.primary, color: colors.background }}
        >
          Create New Deal
        </button>

        {/* Cancel */}
        <button
          onClick={() => navigate('/')}
          className="w-full text-sm"
          style={{ color: colors.textSecondary }}
        >
          Cancel
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
