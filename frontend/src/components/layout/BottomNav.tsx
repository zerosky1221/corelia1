import { Home, Search, User, Gavel } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';

export function BottomNav() {
  const { colors } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const tabs = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/marketplace', icon: Search, label: 'Browse' },
    { path: '/auctions', icon: Gavel, label: 'Auctions' },
    { path: '/profile', icon: User, label: 'Profile' },
  ];

  return (
    <div
      className="fixed bottom-0 left-0 right-0 max-w-md mx-auto border-t"
      style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
    >
      <div className="flex justify-around items-center px-6 py-4">
        {tabs.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path;
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className="flex flex-col items-center gap-1 transition-opacity"
              style={{ opacity: isActive ? 1 : 0.4, color: colors.text }}
            >
              <Icon className="w-5 h-5" strokeWidth={1.5} />
              <span className="text-xs">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
