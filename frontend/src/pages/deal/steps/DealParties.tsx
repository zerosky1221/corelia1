import { ArrowLeft, User, Mail } from 'lucide-react';
import { useTheme } from '../../../contexts/ThemeContext';
import { useAuthStore } from '../../../store/authStore';
import { DealData } from '../DealBuilder';

interface Props {
  data: Partial<DealData>;
  onUpdate: (data: Partial<DealData>) => void;
  onNext: () => void;
  onBack: () => void;
}

export function DealPartiesStep({ data, onUpdate, onNext, onBack }: Props) {
  const { colors } = useTheme();
  const { user } = useAuthStore();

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
          Deal Parties
        </h1>
        <p style={{ color: colors.textSecondary }}>
          Set up buyer and seller
        </p>
      </div>

      <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
        {/* Your Role */}
        <div>
          <label className="block text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
            You
          </label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => onUpdate({ role: 'buyer' })}
              className="flex-1 py-4 rounded-xl font-medium transition-colors"
              style={{
                backgroundColor: data.role === 'buyer' ? colors.primary : colors.surface,
                color: data.role === 'buyer' ? colors.background : colors.text,
              }}
            >
              Buyer
            </button>
            <button
              type="button"
              onClick={() => onUpdate({ role: 'seller' })}
              className="flex-1 py-4 rounded-xl font-medium transition-colors"
              style={{
                backgroundColor: data.role === 'seller' ? colors.primary : colors.surface,
                color: data.role === 'seller' ? colors.background : colors.text,
              }}
            >
              Seller
            </button>
          </div>
        </div>

        {/* Your Info */}
        <div
          className="rounded-xl p-5 border"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <div className="flex items-center gap-4">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.firstName || 'User'}
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : (
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center"
                style={{ backgroundColor: colors.background }}
              >
                <User className="w-6 h-6" style={{ color: colors.textSecondary }} />
              </div>
            )}
            <div>
              <p style={{ color: colors.text }}>
                {user?.firstName || 'User'}{user?.lastName ? ` ${user.lastName}` : ''}
              </p>
              <p className="text-sm" style={{ color: colors.textSecondary }}>
                {user?.username ? `@${user.username}` : ''} • {data.role === 'buyer' ? 'Buyer' : 'Seller'}
              </p>
            </div>
          </div>
        </div>

        {/* Invite Counterparty */}
        <div>
          <label className="block text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
            Invite Counterparty
          </label>

          <div>
            <label className="block text-sm mb-2" style={{ color: colors.text }}>
              Email or User ID
            </label>
            <div className="relative">
              <Mail
                className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                style={{ color: colors.textSecondary }}
              />
              <input
                type="text"
                value={data.counterpartyEmail || ''}
                onChange={(e) => onUpdate({ counterpartyEmail: e.target.value })}
                placeholder="user@example.com or #12345"
                className="w-full pl-12 pr-4 py-4 rounded-xl border-0"
                style={{ backgroundColor: colors.surface, color: colors.text }}
              />
            </div>
          </div>

          {/* Info Box */}
          <div
            className="rounded-xl p-4 mt-4"
            style={{ backgroundColor: colors.surface }}
          >
            <p className="text-sm leading-relaxed" style={{ color: colors.textSecondary }}>
              You can invite the other party via email or their Corelia User ID.
              They will receive a secure invitation to join this deal.
            </p>
          </div>
        </div>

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
