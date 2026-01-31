import { useNavigate } from 'react-router-dom';
import { UserSummary } from '../../types';
import { getInitials } from '../../utils/format';

interface UserBadgeProps {
  user: UserSummary;
  size?: 'sm' | 'md' | 'lg';
  showRating?: boolean;
  clickable?: boolean;
}

export function UserBadge({
  user,
  size = 'md',
  showRating = true,
  clickable = true,
}: UserBadgeProps) {
  const navigate = useNavigate();

  const sizes = {
    sm: { avatar: 'w-8 h-8', text: 'text-sm', rating: 'text-xs' },
    md: { avatar: 'w-10 h-10', text: 'text-base', rating: 'text-sm' },
    lg: { avatar: 'w-12 h-12', text: 'text-lg', rating: 'text-base' },
  };

  const handleClick = () => {
    if (clickable) {
      navigate(`/user/${user.id}`);
    }
  };

  return (
    <div
      className={`flex items-center gap-3 ${clickable ? 'cursor-pointer' : ''}`}
      onClick={handleClick}
    >
      {user.avatarUrl ? (
        <img
          src={user.avatarUrl}
          alt={user.firstName}
          className={`${sizes[size].avatar} rounded-full object-cover`}
        />
      ) : (
        <div
          className={`${sizes[size].avatar} rounded-full bg-accent-copper flex items-center justify-center`}
        >
          <span className="text-white font-medium">
            {getInitials(user.firstName, user.lastName)}
          </span>
        </div>
      )}

      <div>
        <p className={`font-medium text-text-primary ${sizes[size].text}`}>
          {user.firstName} {user.lastName || ''}
        </p>
        {user.username && (
          <p className="text-text-secondary text-sm">@{user.username}</p>
        )}
        {showRating && user.rating && (
          <div className={`flex items-center gap-1 ${sizes[size].rating}`}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-4 h-4 text-warning"
            >
              <path
                fillRule="evenodd"
                d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-text-secondary">
              {parseFloat(user.rating).toFixed(1)}
            </span>
            {user.dealsCompleted !== undefined && (
              <span className="text-text-secondary">
                ({user.dealsCompleted} deals)
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
