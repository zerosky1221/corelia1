import { createContext, useContext, ReactNode, useEffect } from 'react';
import { TonConnectUIProvider, useTonConnectUI, useTonWallet, useTonAddress } from '@tonconnect/ui-react';
import { useAuthStore } from '../store/authStore';
import { usersApi } from '../api/users.api';

interface TonConnectContextType {
  wallet: ReturnType<typeof useTonWallet>;
  address: string | null;
  connected: boolean;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  sendTransaction: (amount: number, recipient: string) => Promise<string>;
}

const TonConnectContext = createContext<TonConnectContextType | undefined>(undefined);

function TonConnectProviderInner({ children }: { children: ReactNode }) {
  const wallet = useTonWallet();
  const address = useTonAddress();
  const [tonConnectUI] = useTonConnectUI();
  const { setWalletConnected, setWalletAddress, updateTrustScore, isAuthenticated } = useAuthStore();

  // Sync wallet state with auth store and backend
  useEffect(() => {
    const syncWallet = async () => {
      const connected = !!wallet;
      const walletAddr = address || null;

      // Update local store first
      setWalletConnected(connected);
      setWalletAddress(walletAddr);

      // Sync with backend if authenticated
      if (isAuthenticated) {
        try {
          await usersApi.updateWallet(walletAddr, connected);
          // Trust score is automatically recalculated by backend on wallet update
          updateTrustScore();
        } catch (err) {
          console.error('Failed to sync wallet with backend:', err);
        }
      }
    };

    syncWallet();
  }, [wallet, address, setWalletConnected, setWalletAddress, updateTrustScore, isAuthenticated]);

  const connect = async () => {
    await tonConnectUI.openModal();
  };

  const disconnect = async () => {
    await tonConnectUI.disconnect();
  };

  const sendTransaction = async (amount: number, recipient: string): Promise<string> => {
    if (!wallet) throw new Error('Wallet not connected');

    const transaction = {
      validUntil: Math.floor(Date.now() / 1000) + 600, // 10 min
      messages: [
        {
          address: recipient,
          amount: String(amount * 1e9), // Convert to nanoTON
        },
      ],
    };

    const result = await tonConnectUI.sendTransaction(transaction);
    return result.boc;
  };

  return (
    <TonConnectContext.Provider
      value={{
        wallet,
        address,
        connected: !!wallet,
        connect,
        disconnect,
        sendTransaction,
      }}
    >
      {children}
    </TonConnectContext.Provider>
  );
}

export function TonConnectProvider({ children }: { children: ReactNode }) {
  const manifestUrl = `${window.location.origin}/tonconnect-manifest.json`;

  return (
    <TonConnectUIProvider manifestUrl={manifestUrl}>
      <TonConnectProviderInner>
        {children}
      </TonConnectProviderInner>
    </TonConnectUIProvider>
  );
}

export function useTonConnect() {
  const context = useContext(TonConnectContext);
  if (!context) {
    throw new Error('useTonConnect must be used within TonConnectProvider');
  }
  return context;
}
