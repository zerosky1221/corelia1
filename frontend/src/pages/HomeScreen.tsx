import { ArrowUpRight, ArrowDownLeft, Lock, Wallet, Shield, TrendingUp, Gavel, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useAuthStore } from '../store/authStore';
import { Layout } from '../components/layout/Layout';
import { NotificationBell } from '../components/common/NotificationBell';

export function HomeScreen() {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const { user, isWalletConnected } = useAuthStore();

  return (
    <Layout showNotifications>
      {/* Header */}
      <div className="px-6 pt-14 pb-6 safe-area-top">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.firstName || 'User'}
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: colors.surface }}
              >
                <User className="w-5 h-5" style={{ color: colors.textSecondary }} />
              </div>
            )}
            <div>
              <p className="text-sm" style={{ color: colors.textSecondary }}>
                Welcome back,
              </p>
              <p className="font-medium" style={{ color: colors.text }}>
                {user?.firstName || 'User'}{user?.lastName ? ` ${user.lastName}` : ''}
              </p>
            </div>
          </div>
          <NotificationBell />
        </div>
        <h1
          className="text-2xl mb-1"
          style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
        >
          Corelia
        </h1>
        <p className="text-sm" style={{ color: colors.textSecondary }}>
          Platform for secure transactions
        </p>
      </div>

      {/* Wallet Connection Card */}
      {!isWalletConnected ? (
        <div className="px-6 mb-6">
          <button
            onClick={() => navigate('/wallet/connect')}
            className="w-full rounded-xl p-6 border text-left"
            style={{ backgroundColor: colors.surface, borderColor: colors.primary }}
          >
            <div className="flex items-center gap-4">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${colors.primary}20` }}
              >
                <Wallet className="w-6 h-6" style={{ color: colors.primary }} />
              </div>
              <div className="flex-1">
                <p className="mb-1" style={{ color: colors.text }}>Connect Wallet</p>
                <p className="text-sm" style={{ color: colors.textSecondary }}>
                  Link your TON wallet to start trading
                </p>
              </div>
            </div>
          </button>
        </div>
      ) : (
        /* Balance Card - only show when wallet connected */
        <div className="px-6 mb-6">
          <div
            className="rounded-xl p-8 border"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            <p className="text-xs uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
              Available Balance
            </p>
            <h2
              className="text-5xl mb-6"
              style={{ fontFamily: 'Fraunces, serif', fontWeight: 500, color: colors.text }}
            >
              ${parseFloat(user?.balance || '0').toLocaleString()}
            </h2>
            <div
              className="flex items-center justify-between text-sm border-t pt-4"
              style={{ borderColor: colors.surfaceBorder }}
            >
              <div className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5" style={{ opacity: 0.4, color: colors.text }} strokeWidth={1.5} />
                <span style={{ color: colors.textSecondary }}>In Escrow</span>
              </div>
              <span className="font-semibold" style={{ color: colors.text }}>
                ${parseFloat(user?.frozenBalance || '0').toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="px-6 mb-6">
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => navigate('/new-deal')}
            className="rounded-xl p-5 text-left"
            style={{ backgroundColor: colors.primary, color: colors.background }}
          >
            <ArrowUpRight className="w-5 h-5 mb-2" strokeWidth={1.5} />
            <p className="font-medium text-sm">New Deal</p>
          </button>
          <button
            onClick={() => navigate('/marketplace')}
            className="rounded-xl p-5 text-left"
            style={{ backgroundColor: colors.primary, color: colors.background, opacity: 0.9 }}
          >
            <ArrowDownLeft className="w-5 h-5 mb-2" strokeWidth={1.5} />
            <p className="font-medium text-sm">Browse</p>
          </button>
          <button
            onClick={() => navigate('/auctions')}
            className="rounded-xl p-5 text-left"
            style={{ backgroundColor: colors.primary, color: colors.background, opacity: 0.85 }}
          >
            <Gavel className="w-5 h-5 mb-2" strokeWidth={1.5} />
            <p className="font-medium text-sm">Auctions</p>
          </button>
        </div>
      </div>

      {/* Trust Score Card */}
      <div className="px-6 mb-6">
        <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
          Your Trust Score
        </h3>
        <div
          className="rounded-xl p-5 border"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5" style={{ color: colors.success }} strokeWidth={1.5} />
              <span style={{ color: colors.text }}>Trust Score</span>
            </div>
            <span
              className="text-2xl font-semibold"
              style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
            >
              {user?.trustScore || 0}
            </span>
          </div>
          <div
            className="w-full h-2 rounded-full overflow-hidden"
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
          <p className="text-xs mt-3" style={{ color: colors.textSecondary }}>
            Complete verification to increase your score
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="px-6 mb-6">
        <div className="grid grid-cols-3 gap-3">
          <div
            className="rounded-xl p-4 border text-center"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            <p className="text-2xl font-semibold" style={{ color: colors.text }}>
              {user?.dealsCompleted || 0}
            </p>
            <p className="text-xs" style={{ color: colors.textSecondary }}>Deals</p>
          </div>
          <div
            className="rounded-xl p-4 border text-center"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            <p className="text-2xl font-semibold" style={{ color: colors.text }}>
              {user?.rating || '5.0'}
            </p>
            <p className="text-xs" style={{ color: colors.textSecondary }}>Rating</p>
          </div>
          <div
            className="rounded-xl p-4 border text-center"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            <p className="text-2xl font-semibold" style={{ color: colors.text }}>
              {user?.verificationLevel || 0}
            </p>
            <p className="text-xs" style={{ color: colors.textSecondary }}>Level</p>
          </div>
        </div>
      </div>

      {/* Verification Progress */}
      <div className="px-6 mb-6">
        <button
          onClick={() => navigate('/verification')}
          className="w-full rounded-xl p-5 border text-left"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-5 h-5" style={{ color: colors.primary }} strokeWidth={1.5} />
              <div>
                <p style={{ color: colors.text }}>Complete Verification</p>
                <p className="text-sm" style={{ color: colors.textSecondary }}>
                  Unlock higher limits & features
                </p>
              </div>
            </div>
            <div
              className="px-3 py-1 rounded-full text-xs"
              style={{ backgroundColor: `${colors.primary}20`, color: colors.primary }}
            >
              {user?.verificationLevel || 0}/3
            </div>
          </div>
        </button>
      </div>
    </Layout>
  );
}
