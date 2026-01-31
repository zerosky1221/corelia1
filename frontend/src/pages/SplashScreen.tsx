import { useTheme } from '../contexts/ThemeContext';

export function SplashScreen() {
  const { colors } = useTheme();

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ backgroundColor: colors.background }}
    >
      <h1
        className="text-6xl tracking-wide opacity-0 animate-[fadeIn_1.2s_ease-out_forwards]"
        style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
      >
        Corelia
      </h1>
    </div>
  );
}
