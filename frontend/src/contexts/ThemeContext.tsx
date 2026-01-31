import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Theme = 'light' | 'dark';

interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceBorder: string;
  primary: string;
  primaryHover: string;
  secondary: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  success: string;
  successBorder: string;
  warning: string;
  warningBorder: string;
  error: string;
  errorBorder: string;
  info: string;
  glass: string;
  glassBorder: string;
}

interface ThemeContextType {
  theme: Theme;
  colors: ThemeColors;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const lightColors: ThemeColors = {
  background: '#FAF8F5',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceBorder: 'rgba(0, 0, 0, 0.06)',
  primary: '#C97A5A',
  primaryHover: '#B86A4A',
  secondary: '#8B7355',
  text: '#3B2F2A',
  textSecondary: 'rgba(59, 47, 42, 0.6)',
  textTertiary: 'rgba(59, 47, 42, 0.4)',
  success: '#7E9B8A',
  successBorder: '#7E9B8A',
  warning: '#D4A373',
  warningBorder: '#D4A373',
  error: '#9E4A3F',
  errorBorder: '#9E4A3F',
  info: '#5B8FB9',
  glass: 'rgba(255, 255, 255, 0.7)',
  glassBorder: 'rgba(255, 255, 255, 0.3)',
};

const darkColors: ThemeColors = {
  background: '#15110E',
  surface: '#1C1713',
  surfaceElevated: '#2A221D',
  surfaceBorder: 'rgba(255, 255, 255, 0.08)',
  primary: '#C97A5A',
  primaryHover: '#D98A6A',
  secondary: '#A08060',
  text: '#F3EDE6',
  textSecondary: 'rgba(243, 237, 230, 0.6)',
  textTertiary: 'rgba(243, 237, 230, 0.4)',
  success: '#7E9E91',
  successBorder: '#7E9E91',
  warning: '#D4A373',
  warningBorder: '#D4A373',
  error: '#B15C5C',
  errorBorder: '#B15C5C',
  info: '#6BA3C9',
  glass: 'rgba(28, 23, 19, 0.8)',
  glassBorder: 'rgba(255, 255, 255, 0.1)',
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    // Check localStorage first
    const saved = localStorage.getItem('corelia-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    // Fallback to system preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    // Apply theme to document
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('corelia-theme', theme);

    // Update CSS variables for native feel
    const colors = theme === 'light' ? lightColors : darkColors;
    document.documentElement.style.setProperty('--color-background', colors.background);
    document.documentElement.style.setProperty('--color-surface', colors.surface);
    document.documentElement.style.setProperty('--color-text', colors.text);
    document.documentElement.style.setProperty('--color-primary', colors.primary);
  }, [theme]);

  // Listen for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      const saved = localStorage.getItem('corelia-theme');
      if (!saved) {
        setThemeState(e.matches ? 'dark' : 'light');
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  const toggleTheme = () => {
    setThemeState(prev => prev === 'light' ? 'dark' : 'light');
  };

  const colors = theme === 'light' ? lightColors : darkColors;

  return (
    <ThemeContext.Provider value={{ theme, colors, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
