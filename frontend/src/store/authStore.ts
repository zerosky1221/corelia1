import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '../types';
import { authApi } from '../api/auth.api';
import { usersApi } from '../api/users.api';
import { apiClient } from '../api/client';

interface Document {
  id: string;
  type: 'passport' | 'id_card' | 'driver_license' | 'utility_bill' | 'bank_statement';
  status: 'pending' | 'approved' | 'rejected';
  uploadedAt: string;
}

interface ExtendedUser extends Omit<User, 'monthlyVolume' | 'totalVolume'> {
  trustScore: number;
  verificationLevel: number;
  isVerified: boolean;
  documents: Document[];
  monthlyVolume: number;
  totalVolume: number;
  identityVerified: boolean;
  addressVerified: boolean;
  bankLinked: boolean;
}

interface AuthState {
  user: ExtendedUser | null;
  token: string | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  isWalletConnected: boolean;
  walletAddress: string | null;

  // Computed
  isAuthenticated: boolean;

  // Actions
  init: () => Promise<void>;
  login: (initData: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setUser: (user: ExtendedUser) => void;
  setWalletConnected: (connected: boolean) => void;
  setWalletAddress: (address: string | null) => void;
  updateTrustScore: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      isInitialized: false,
      error: null,
      isWalletConnected: false,
      walletAddress: null,

      // Computed - check if user is authenticated
      get isAuthenticated() {
        return !!get().token && !!get().user;
      },

      init: async () => {
        const storedToken = localStorage.getItem('token');

        if (storedToken) {
          apiClient.setToken(storedToken);
          set({ token: storedToken, isLoading: true });

          try {
            const user = await usersApi.getMe();
            const extendedUser: ExtendedUser = {
              ...user,
              trustScore: user.trustScore ?? 0,
              verificationLevel: user.verificationLevel ?? 0,
              isVerified: (user.verificationLevel ?? 0) >= 2,
              documents: [],
              monthlyVolume: parseFloat(user.monthlyVolume || '0') || 0,
              totalVolume: parseFloat(user.totalVolume || '0') || 0,
              identityVerified: user.identityVerified ?? false,
              addressVerified: user.addressVerified ?? false,
              bankLinked: user.bankLinked ?? false,
            };
            set({
              user: extendedUser,
              isLoading: false,
              isInitialized: true,
              isWalletConnected: user.walletConnected ?? false,
              walletAddress: user.walletAddress ?? null,
            });
            // Only recalculate locally if backend doesn't provide trust score
            if (user.trustScore === undefined) {
              get().updateTrustScore();
            }
          } catch {
            apiClient.setToken(null);
            set({ token: null, user: null, isLoading: false, isInitialized: true });
          }
        } else {
          // Try to login with Telegram initData
          const tg = window.Telegram?.WebApp;
          console.log('[Auth] Telegram WebApp available:', !!tg);
          console.log('[Auth] initData available:', !!tg?.initData);
          console.log('[Auth] initData length:', tg?.initData?.length);

          if (tg?.initData) {
            // Set immediate user data from initDataUnsafe for faster UI response
            const telegramUser = tg.initDataUnsafe?.user;
            console.log('[Auth] Telegram user from initDataUnsafe:', telegramUser);
            if (telegramUser) {
              const immediateUser: ExtendedUser = {
                id: '',
                telegramId: telegramUser.id.toString(),
                username: telegramUser.username || null,
                firstName: telegramUser.first_name,
                lastName: telegramUser.last_name || null,
                avatarUrl: telegramUser.photo_url || null,
                balance: '0',
                frozenBalance: '0',
                rating: '5.0',
                dealsCompleted: 0,
                trustScore: 0,
                verificationLevel: 0,
                isVerified: false,
                documents: [],
                monthlyVolume: 0,
                totalVolume: 0,
                identityVerified: false,
                addressVerified: false,
                bankLinked: false,
              };
              set({ user: immediateUser, isLoading: true });
            } else {
              set({ isLoading: true });
            }

            try {
              await get().login(tg.initData);
            } catch {
              // Keep the immediate user data if login fails
              set({ isLoading: false, isInitialized: true });
            }
          } else {
            // Development mode - use mock data only when not in Telegram
            if (import.meta.env.DEV) {
              const devUser: ExtendedUser = {
                id: 'dev-user-1',
                telegramId: '123456789',
                username: 'devuser',
                firstName: 'Dev',
                lastName: 'User',
                avatarUrl: null,
                balance: '0',
                frozenBalance: '0',
                rating: '5.0',
                dealsCompleted: 0,
                trustScore: 0,
                verificationLevel: 0,
                isVerified: false,
                documents: [],
                monthlyVolume: 0,
                totalVolume: 0,
                identityVerified: false,
                addressVerified: false,
                bankLinked: false,
              };
              set({ user: devUser, isInitialized: true });
              get().updateTrustScore();
            } else {
              set({ isInitialized: true });
            }
          }
        }
      },

      login: async (initData: string) => {
        set({ isLoading: true, error: null });

        try {
          console.log('[Auth] Attempting login with initData length:', initData?.length);
          const response = await authApi.loginWithTelegram(initData);
          console.log('[Auth] Login successful, token received');
          apiClient.setToken(response.token);
          console.log('[Auth] Token saved to localStorage');
          const user = response.user;
          const extendedUser: ExtendedUser = {
            ...user,
            trustScore: user.trustScore ?? 0,
            verificationLevel: user.verificationLevel ?? 0,
            isVerified: (user.verificationLevel ?? 0) >= 2,
            documents: [],
            monthlyVolume: parseFloat(user.monthlyVolume || '0') || 0,
            totalVolume: parseFloat(user.totalVolume || '0') || 0,
            identityVerified: user.identityVerified ?? false,
            addressVerified: user.addressVerified ?? false,
            bankLinked: user.bankLinked ?? false,
          };
          set({
            user: extendedUser,
            token: response.token,
            isLoading: false,
            isInitialized: true,
            isWalletConnected: user.walletConnected ?? false,
            walletAddress: user.walletAddress ?? null,
          });
          // Only recalculate locally if backend doesn't provide trust score
          if (user.trustScore === undefined) {
            get().updateTrustScore();
          }
        } catch (error) {
          set({
            error: 'Failed to authenticate',
            isLoading: false,
            isInitialized: true,
          });
          throw error;
        }
      },

      logout: () => {
        apiClient.setToken(null);
        set({
          user: null,
          token: null,
          isWalletConnected: false,
          walletAddress: null,
        });
      },

      refreshUser: async () => {
        try {
          const user = await usersApi.getMe();
          const currentUser = get().user;
          if (currentUser) {
            // Merge backend data with local state, preferring backend values
            set({
              user: {
                ...currentUser,
                ...user,
                // Use backend trust score if available
                trustScore: user.trustScore ?? currentUser.trustScore,
                verificationLevel: user.verificationLevel ?? currentUser.verificationLevel,
                identityVerified: user.identityVerified ?? currentUser.identityVerified,
                addressVerified: user.addressVerified ?? currentUser.addressVerified,
                bankLinked: user.bankLinked ?? currentUser.bankLinked,
                monthlyVolume: parseFloat(user.monthlyVolume || '0') || currentUser.monthlyVolume,
                totalVolume: parseFloat(user.totalVolume || '0') || currentUser.totalVolume,
                isVerified: (user.verificationLevel ?? 0) >= 2,
              },
            });

            // Update wallet state from backend
            if (user.walletConnected !== undefined) {
              set({
                isWalletConnected: user.walletConnected,
                walletAddress: user.walletAddress || null,
              });
            }
          }
        } catch {
          // Ignore errors
        }
      },

      setUser: (user) => set({ user }),

      setWalletConnected: (connected) => {
        set({ isWalletConnected: connected });
        if (connected) {
          get().updateTrustScore();
        }
      },

      setWalletAddress: (address) => set({ walletAddress: address }),

      updateTrustScore: () => {
        const { user, isWalletConnected } = get();
        if (!user) return;

        let score = 0;

        // Wallet connected: +20
        if (isWalletConnected) score += 20;

        // Telegram verified: +10
        if (user.telegramId) score += 10;

        // Identity verified: +20
        if (user.identityVerified) score += 20;

        // Address verified: +20
        if (user.addressVerified) score += 20;

        // Bank linked: +10
        if (user.bankLinked) score += 10;

        // Each document approved: +20
        const approvedDocs = user.documents.filter(d => d.status === 'approved').length;
        score += approvedDocs * 20;

        // Deals completed: +2 each (max 20)
        score += Math.min(user.dealsCompleted * 2, 20);

        // Rating bonus: (rating - 3) * 5
        const rating = parseFloat(user.rating) || 5;
        if (rating > 3) {
          score += Math.round((rating - 3) * 5);
        }

        // Cap at 100
        score = Math.min(score, 100);

        // Determine verification level
        let verificationLevel = 0;
        if (score >= 30) verificationLevel = 1;
        if (score >= 60) verificationLevel = 2;
        if (score >= 90) verificationLevel = 3;

        set({
          user: {
            ...user,
            trustScore: score,
            verificationLevel,
            isVerified: verificationLevel >= 2,
          },
        });
      },
    }),
    {
      name: 'corelia-auth',
      partialize: (state) => ({
        token: state.token,
        walletAddress: state.walletAddress,
        isWalletConnected: state.isWalletConnected,
      }),
    }
  )
);
