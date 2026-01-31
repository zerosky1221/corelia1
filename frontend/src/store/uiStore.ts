import { create } from 'zustand';

interface UIState {
  isLoading: boolean;
  loadingMessage: string | null;
  error: string | null;

  setLoading: (loading: boolean, message?: string) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isLoading: false,
  loadingMessage: null,
  error: null,

  setLoading: (loading: boolean, message?: string) => {
    set({ isLoading: loading, loadingMessage: message || null });
  },

  setError: (error: string | null) => {
    set({ error });
  },

  clearError: () => {
    set({ error: null });
  },
}));
