import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { BottomNav } from '../components/layout/BottomNav';

export default function NotFound() {
  const navigate = useNavigate();
  const { colors } = useTheme();

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: colors.background }}>
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-120px)] px-6 text-center">
        <div
          className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
          style={{ backgroundColor: colors.surface }}
        >
          <AlertCircle className="w-10 h-10" style={{ color: colors.textSecondary }} strokeWidth={1.5} />
        </div>

        <h1
          className="text-4xl mb-2"
          style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
        >
          404
        </h1>
        <p className="text-xl mb-2" style={{ color: colors.text }}>
          Page Not Found
        </p>
        <p className="text-sm mb-8 max-w-sm" style={{ color: colors.textSecondary }}>
          The page you're looking for doesn't exist or has been moved.
        </p>

        <button
          onClick={() => navigate('/')}
          className="px-8 py-3 rounded-xl"
          style={{ backgroundColor: colors.primary, color: colors.background }}
        >
          Go to Home
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
