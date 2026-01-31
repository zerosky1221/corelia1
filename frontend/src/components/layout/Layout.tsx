import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BottomNav } from './BottomNav';
import { NotificationBell } from '../common/NotificationBell';
import { useTheme } from '../../contexts/ThemeContext';

interface LayoutProps {
  children: ReactNode;
  showBack?: boolean;
  title?: string;
  showNav?: boolean;
  showNotifications?: boolean;
  headerRight?: ReactNode;
}

export function Layout({
  children,
  showBack = false,
  title,
  showNav = true,
  showNotifications = false,
  headerRight,
}: LayoutProps) {
  const { colors } = useTheme();
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: colors.background }}
    >
      {(showBack || title || showNotifications || headerRight) && (
        <div className="px-6 pt-6 safe-area-top">
          <div className="flex items-center justify-between mb-4">
            {showBack ? (
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-sm"
                style={{ color: colors.textSecondary }}
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                <span>Back</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              {showNotifications && <NotificationBell />}
              {headerRight}
            </div>
          </div>

          {title && (
            <h1
              className="text-2xl"
              style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
            >
              {title}
            </h1>
          )}
        </div>
      )}

      <div className={showNav ? 'pb-24' : ''}>
        {children}
      </div>

      {showNav && <BottomNav />}
    </div>
  );
}

export default Layout;
