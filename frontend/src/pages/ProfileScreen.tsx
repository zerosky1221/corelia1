import { useNavigate } from 'react-router-dom';
import {
  User, Sun, Moon, Globe, Shield, CreditCard, MapPin,
  Settings, Lock, FileText, LogOut, ChevronRight
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { useTheme } from '../contexts/ThemeContext';
import { useAuthStore } from '../store/authStore';
import { useTonConnect } from '../contexts/TonConnectContext';

export function ProfileScreen() {
  const { colors, theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const { user, logout, isWalletConnected } = useAuthStore();
  const { disconnect } = useTonConnect();

  const verificationItems = [
    {
      id: 'identity',
      title: 'Identity Verified',
      description: 'Government ID confirmed',
      verified: user?.identityVerified,
      icon: Shield
    },
    {
      id: 'bank',
      title: 'Bank Account',
      description: isWalletConnected ? '••••5847 linked' : 'Not linked',
      verified: user?.bankLinked,
      icon: CreditCard
    },
    {
      id: 'address',
      title: 'Address Verification',
      description: user?.addressVerified ? 'Confirmed' : 'Not completed',
      verified: user?.addressVerified,
      icon: MapPin
    },
  ];

  const settingsItems = [
    { id: 'account', title: 'Account Settings', icon: Settings },
    { id: 'security', title: 'Security & Privacy', icon: Lock },
    { id: 'legal', title: 'Legal & Terms', icon: FileText },
  ];

  const handleLogout = async () => {
    if (isWalletConnected) {
      try {
        await disconnect();
      } catch (e) {
        console.error('Failed to disconnect wallet:', e);
      }
    }
    logout();
    navigate('/');
  };

  return (
    <Layout>
      <div className="px-6 pt-14 pb-8 safe-area-top">
        {/* Header */}
        <h1
          className="text-3xl mb-2"
          style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
        >
          Profile
        </h1>
        <p style={{ color: colors.textSecondary }}>
          Account & security settings
        </p>
      </div>

      <div className="px-6 space-y-6 pb-8">
        {/* User Card */}
        <div
          className="rounded-xl p-5 border"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <div className="flex items-center gap-4 mb-4">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.firstName || 'User'}
                className="w-14 h-14 rounded-full object-cover"
              />
            ) : (
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center"
                style={{ backgroundColor: colors.background }}
              >
                <User className="w-7 h-7" style={{ color: colors.textSecondary }} />
              </div>
            )}
            <div>
              <p className="font-medium text-lg" style={{ color: colors.text }}>
                {user?.firstName || 'User'}{user?.lastName ? ` ${user.lastName}` : ''}
              </p>
              <p style={{ color: colors.textSecondary }}>
                {user?.username ? `@${user.username}` : `User #${user?.id?.slice(-4) || '0000'}`}
              </p>
            </div>
          </div>
          <div
            className="flex items-center gap-2 pt-4 border-t"
            style={{ borderColor: colors.surfaceBorder }}
          >
            <Shield className="w-4 h-4" style={{ color: colors.success }} />
            <span style={{ color: colors.success }}>
              {(user?.verificationLevel || 0) >= 2 ? 'Verified Account' : 'Basic Account'}
            </span>
          </div>
        </div>

        {/* Settings Section */}
        <div>
          <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
            Settings
          </h3>

          {/* Theme Toggle */}
          <div
            className="rounded-xl p-5 border mb-3"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            <div className="flex items-center gap-3 mb-4">
              {theme === 'light' ? (
                <Sun className="w-5 h-5" style={{ color: colors.textSecondary }} />
              ) : (
                <Moon className="w-5 h-5" style={{ color: colors.textSecondary }} />
              )}
              <span style={{ color: colors.text }}>Theme</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setTheme('light')}
                className="flex-1 py-3 rounded-xl text-sm font-medium"
                style={{
                  backgroundColor: theme === 'light' ? colors.primary : colors.background,
                  color: theme === 'light' ? colors.background : colors.text,
                }}
              >
                Light
              </button>
              <button
                onClick={() => setTheme('dark')}
                className="flex-1 py-3 rounded-xl text-sm font-medium"
                style={{
                  backgroundColor: theme === 'dark' ? colors.primary : colors.background,
                  color: theme === 'dark' ? colors.background : colors.text,
                }}
              >
                Dark
              </button>
            </div>
          </div>

          {/* Language Toggle */}
          <div
            className="rounded-xl p-5 border"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            <div className="flex items-center gap-3 mb-4">
              <Globe className="w-5 h-5" style={{ color: colors.textSecondary }} />
              <span style={{ color: colors.text }}>Language</span>
            </div>
            <div className="flex gap-2">
              <button
                className="flex-1 py-3 rounded-xl text-sm font-medium"
                style={{ backgroundColor: colors.primary, color: colors.background }}
              >
                English
              </button>
              <button
                className="flex-1 py-3 rounded-xl text-sm font-medium"
                style={{ backgroundColor: colors.background, color: colors.text }}
              >
                Русский
              </button>
            </div>
          </div>
        </div>

        {/* Trust Status */}
        <div>
          <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
            Trust Status
          </h3>
          <div
            className="rounded-xl p-5 border"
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
              className="w-full h-2 rounded-full overflow-hidden mb-4"
              style={{ backgroundColor: colors.surfaceBorder }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${user?.trustScore || 0}%`,
                  backgroundColor: colors.success
                }}
              />
            </div>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xl font-semibold" style={{ color: colors.text }}>
                  {user?.dealsCompleted || 0}
                </p>
                <p className="text-xs" style={{ color: colors.textSecondary }}>Deals</p>
              </div>
              <div>
                <p className="text-xl font-semibold" style={{ color: colors.text }}>
                  {(user?.verificationLevel || 0) >= 2 ? '2 years' : 'New'}
                </p>
                <p className="text-xs" style={{ color: colors.textSecondary }}>Verified</p>
              </div>
              <div>
                <p className="text-xl font-semibold" style={{ color: colors.text }}>
                  ${((user?.totalVolume || 0) / 1000).toFixed(0)}k
                </p>
                <p className="text-xs" style={{ color: colors.textSecondary }}>Volume</p>
              </div>
            </div>
          </div>
        </div>

        {/* Verification */}
        <div>
          <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
            Verification
          </h3>
          <div className="space-y-3">
            {verificationItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(`/verification/${item.id}`)}
                  className="w-full rounded-xl p-5 border flex items-center justify-between text-left"
                  style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
                >
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      {item.verified && (
                        <div
                          className="absolute -top-1 -left-1 w-3 h-3 rounded-full"
                          style={{ backgroundColor: colors.success }}
                        />
                      )}
                      <Icon className="w-5 h-5" style={{ color: colors.textSecondary }} />
                    </div>
                    <div>
                      <p style={{ color: colors.text }}>{item.title}</p>
                      <p className="text-sm" style={{ color: colors.textSecondary }}>
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5" style={{ color: colors.textSecondary }} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Settings Links */}
        <div>
          <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
            More
          </h3>
          <div className="space-y-3">
            {settingsItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className="w-full rounded-xl p-5 border flex items-center justify-between text-left"
                  style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
                >
                  <div className="flex items-center gap-4">
                    <Icon className="w-5 h-5" style={{ color: colors.textSecondary }} />
                    <span style={{ color: colors.text }}>{item.title}</span>
                  </div>
                  <ChevronRight className="w-5 h-5" style={{ color: colors.textSecondary }} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Sign Out */}
        <button
          onClick={handleLogout}
          className="w-full rounded-xl p-5 border flex items-center justify-center gap-2"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <LogOut className="w-5 h-5" style={{ color: colors.error }} />
          <span style={{ color: colors.error }}>Sign Out</span>
        </button>
      </div>
    </Layout>
  );
}
