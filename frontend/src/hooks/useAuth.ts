import { useAuthStore } from '../store/authStore';

export function useAuth() {
  const { user, token, isLoading, isInitialized, login, logout, refreshUser } =
    useAuthStore();

  return {
    user,
    token,
    isLoading,
    isInitialized,
    isAuthenticated: !!token && !!user,
    login,
    logout,
    refreshUser,
  };
}
