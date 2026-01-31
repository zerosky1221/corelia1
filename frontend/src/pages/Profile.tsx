import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { UserRating } from '../components/user/UserRating';
import { BalanceDisplay } from '../components/user/BalanceDisplay';
import { Card } from '../components/common/Card';
import { ProfileSkeleton } from '../components/common/Skeleton';
import { getInitials } from '../utils/format';

export default function Profile() {
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-bg-primary p-4">
        <ProfileSkeleton />
      </div>
    );
  }

  const menuItems = [
    {
      label: 'My Assets',
      description: 'Manage your listed assets',
      path: '/profile/assets',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="w-5 h-5"
        >
          <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
        </svg>
      ),
    },
    {
      label: 'Transaction History',
      description: 'View your payment history',
      path: '/profile/transactions',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="w-5 h-5"
        >
          <path
            fillRule="evenodd"
            d="M4.5 2A1.5 1.5 0 003 3.5v13A1.5 1.5 0 004.5 18h11a1.5 1.5 0 001.5-1.5V7.621a1.5 1.5 0 00-.44-1.06l-4.12-4.122A1.5 1.5 0 0011.378 2H4.5zm2.25 8.5a.75.75 0 000 1.5h6.5a.75.75 0 000-1.5h-6.5zm0 3a.75.75 0 000 1.5h6.5a.75.75 0 000-1.5h-6.5z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
    {
      label: 'My Deals',
      description: 'View your active and past deals',
      path: '/deals',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="w-5 h-5"
        >
          <path
            fillRule="evenodd"
            d="M10 2a.75.75 0 01.75.75v.258a33.186 33.186 0 016.668.83.75.75 0 01-.336 1.461 31.28 31.28 0 00-1.103-.232l1.702 7.545a.75.75 0 01-.387.832A4.981 4.981 0 0115 14c-.825 0-1.606-.2-2.294-.556a.75.75 0 01-.387-.832l1.77-7.849a31.743 31.743 0 00-3.339-.254v11.505a20.01 20.01 0 013.78.501.75.75 0 11-.339 1.462A18.558 18.558 0 0010 17.5c-1.442 0-2.845.165-4.191.477a.75.75 0 01-.338-1.462 20.01 20.01 0 013.779-.501V4.509c-1.129.026-2.243.112-3.34.254l1.771 7.85a.75.75 0 01-.387.83A4.98 4.98 0 015 14a4.98 4.98 0 01-2.294-.556.75.75 0 01-.387-.832L4.02 5.067c-.37.07-.738.148-1.103.232a.75.75 0 01-.336-1.462 33.053 33.053 0 016.668-.829V2.75A.75.75 0 0110 2zM5 7.543L3.92 12.33a3.499 3.499 0 002.16 0L5 7.543zm10 0l-1.08 4.787a3.498 3.498 0 002.16 0L15 7.543z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-bg-primary p-4 space-y-6">
      {/* Profile header */}
      <div className="flex items-center gap-4">
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={user.firstName}
            className="w-20 h-20 rounded-full object-cover"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-accent-copper flex items-center justify-center">
            <span className="text-2xl font-semibold text-white">
              {getInitials(user.firstName, user.lastName)}
            </span>
          </div>
        )}

        <div className="flex-1">
          <h1 className="text-xl font-semibold text-text-primary">
            {user.firstName} {user.lastName || ''}
          </h1>
          {user.username && (
            <p className="text-text-secondary">@{user.username}</p>
          )}
          <div className="mt-1 flex items-center gap-2">
            <UserRating rating={user.rating} size="sm" />
            <span className="text-sm text-text-secondary">
              ({user.dealsCompleted} deals)
            </span>
          </div>
        </div>
      </div>

      {/* Balance */}
      <BalanceDisplay
        balance={user.balance || '0'}
        frozenBalance={user.frozenBalance || '0'}
      />

      {/* Menu */}
      <div className="space-y-3">
        {menuItems.map((item) => (
          <Card
            key={item.path}
            onClick={() => navigate(item.path)}
            hoverable
            className="flex items-center gap-4"
          >
            <div className="w-10 h-10 rounded-full bg-accent-copper/20 flex items-center justify-center text-accent-copper">
              {item.icon}
            </div>
            <div className="flex-1">
              <p className="font-medium text-text-primary">{item.label}</p>
              <p className="text-sm text-text-secondary">{item.description}</p>
            </div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-5 h-5 text-text-secondary"
            >
              <path
                fillRule="evenodd"
                d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
                clipRule="evenodd"
              />
            </svg>
          </Card>
        ))}
      </div>
    </div>
  );
}
