import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet, Shield, Zap } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { useTheme } from '../contexts/ThemeContext';
import { useTonConnect } from '../contexts/TonConnectContext';
import { useAuthStore } from '../store/authStore';

export function WalletConnect() {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const { connect, connected, wallet } = useTonConnect();
  const { setWalletConnected, setWalletAddress } = useAuthStore();

  useEffect(() => {
    if (connected && wallet) {
      setWalletConnected(true);
      setWalletAddress(wallet.account.address);
      navigate('/');
    }
  }, [connected, wallet, setWalletConnected, setWalletAddress, navigate]);

  const handleConnect = async () => {
    try {
      await connect();
    } catch (error) {
      console.error('Failed to connect wallet:', error);
    }
  };

  return (
    <Layout showBack title="Connect Wallet" showNav={false}>
      <div className="px-6 py-8">
        {/* Icon */}
        <div className="flex justify-center mb-8">
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center"
            style={{ backgroundColor: colors.surface }}
          >
            <Wallet className="w-12 h-12" style={{ color: colors.primary }} strokeWidth={1.5} />
          </div>
        </div>

        {/* Title */}
        <h2
          className="text-2xl text-center mb-4"
          style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
        >
          Connect TON Wallet
        </h2>
        <p className="text-center mb-8" style={{ color: colors.textSecondary }}>
          Link your wallet to access all features of Corelia marketplace
        </p>

        {/* Benefits */}
        <div className="space-y-3 mb-8">
          <div
            className="rounded-xl p-4 border flex items-center gap-4"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            <Shield className="w-5 h-5" style={{ color: colors.success }} strokeWidth={1.5} />
            <div>
              <p className="text-sm" style={{ color: colors.text }}>Secure Escrow</p>
              <p className="text-xs" style={{ color: colors.textSecondary }}>
                Smart contract protection
              </p>
            </div>
          </div>

          <div
            className="rounded-xl p-4 border flex items-center gap-4"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            <Zap className="w-5 h-5" style={{ color: colors.primary }} strokeWidth={1.5} />
            <div>
              <p className="text-sm" style={{ color: colors.text }}>Instant Payments</p>
              <p className="text-xs" style={{ color: colors.textSecondary }}>
                Fast TON transactions
              </p>
            </div>
          </div>
        </div>

        {/* Connect Button */}
        <button
          onClick={handleConnect}
          className="w-full rounded-xl py-4 flex items-center justify-center gap-2"
          style={{ backgroundColor: colors.primary, color: colors.background }}
        >
          <Wallet className="w-5 h-5" strokeWidth={1.5} />
          <span>Connect with TON</span>
        </button>

        {/* Supported Wallets */}
        <p className="text-center text-xs mt-6" style={{ color: colors.textSecondary }}>
          Supports Tonkeeper, TON Space, MyTonWallet and more
        </p>
      </div>
    </Layout>
  );
}
