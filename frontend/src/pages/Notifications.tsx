import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Package,
  DollarSign,
  Truck,
  CheckCircle,
  XCircle,
  AlertTriangle,
  MessageCircle,
  Star,
  Shield,
  Clock,
  Trophy,
  TrendingUp,
  ChevronRight,
  Check,
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { Layout } from '../components/layout/Layout';
import { useNotificationStore } from '../store/notificationStore';
import { Notification } from '../api/notifications.api';

const ICON_MAP: Record<string, typeof Bell> = {
  deal_created: Package,
  deal_accepted: CheckCircle,
  deal_paid: DollarSign,
  deal_shipped: Truck,
  deal_delivered: Package,
  deal_completed: CheckCircle,
  deal_cancelled: XCircle,
  deal_disputed: AlertTriangle,
  auction_started: Bell,
  auction_ending_soon: Clock,
  auction_outbid: TrendingUp,
  auction_won: Trophy,
  auction_lost: XCircle,
  auction_ended: Clock,
  new_message: MessageCircle,
  new_review: Star,
  verification_approved: Shield,
  verification_rejected: Shield,
  trust_score_updated: TrendingUp,
  system_announcement: Bell,
};

export default function Notifications() {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    isLoading,
    pagination,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
  } = useNotificationStore();

  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    fetchNotifications(1, filter === 'unread');
  }, [filter, fetchNotifications]);

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }
    if (notification.actionUrl) {
      navigate(notification.actionUrl);
    }
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead();
  };

  const loadMore = () => {
    if (pagination && pagination.page < pagination.totalPages) {
      fetchNotifications(pagination.page + 1, filter === 'unread');
    }
  };

  const getIcon = (type: string) => {
    const Icon = ICON_MAP[type] || Bell;
    return Icon;
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <Layout title="Notifications" showBack>
      {/* Header Actions */}
      <div className="px-6 pt-2 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className="px-4 py-2 rounded-full text-sm font-medium transition-colors"
              style={{
                backgroundColor: filter === 'all' ? colors.primary : colors.surface,
                color: filter === 'all' ? '#FFFFFF' : colors.textSecondary,
              }}
            >
              All
            </button>
            <button
              onClick={() => setFilter('unread')}
              className="px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2"
              style={{
                backgroundColor: filter === 'unread' ? colors.primary : colors.surface,
                color: filter === 'unread' ? '#FFFFFF' : colors.textSecondary,
              }}
            >
              Unread
              {unreadCount > 0 && (
                <span
                  className="px-2 py-0.5 rounded-full text-xs"
                  style={{
                    backgroundColor: filter === 'unread' ? 'rgba(255,255,255,0.2)' : colors.error,
                    color: '#FFFFFF',
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="flex items-center gap-1 text-sm"
              style={{ color: colors.primary }}
            >
              <Check className="w-4 h-4" />
              Mark all read
            </button>
          )}
        </div>
      </div>

      {/* Notifications List */}
      <div className="px-6 pb-24">
        {isLoading && notifications.length === 0 ? (
          <div className="flex justify-center py-12">
            <div
              className="w-8 h-8 border-2 rounded-full animate-spin"
              style={{ borderColor: colors.surfaceBorder, borderTopColor: colors.primary }}
            />
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-12">
            <Bell className="w-12 h-12 mx-auto mb-4" style={{ color: colors.textTertiary }} />
            <p style={{ color: colors.textSecondary }}>
              {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => {
              const Icon = getIcon(notification.type);
              return (
                <button
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className="w-full p-4 rounded-xl border text-left transition-all hover:scale-[1.01]"
                  style={{
                    backgroundColor: notification.read ? colors.surface : colors.surfaceElevated,
                    borderColor: notification.read ? colors.surfaceBorder : colors.primary,
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{
                        backgroundColor: notification.read
                          ? colors.surfaceBorder
                          : `${colors.primary}20`,
                      }}
                    >
                      <Icon
                        className="w-5 h-5"
                        style={{
                          color: notification.read ? colors.textSecondary : colors.primary,
                        }}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4
                          className="font-medium truncate"
                          style={{
                            color: notification.read ? colors.textSecondary : colors.text,
                          }}
                        >
                          {notification.title}
                        </h4>
                        {!notification.read && (
                          <div
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{ backgroundColor: colors.primary }}
                          />
                        )}
                      </div>
                      <p
                        className="text-sm mt-1 line-clamp-2"
                        style={{ color: colors.textSecondary }}
                      >
                        {notification.message}
                      </p>
                      <p className="text-xs mt-2" style={{ color: colors.textTertiary }}>
                        {getTimeAgo(notification.createdAt)}
                      </p>
                    </div>

                    {notification.actionUrl && (
                      <ChevronRight
                        className="w-5 h-5 flex-shrink-0"
                        style={{ color: colors.textTertiary }}
                      />
                    )}
                  </div>
                </button>
              );
            })}

            {/* Load More */}
            {pagination && pagination.page < pagination.totalPages && (
              <button
                onClick={loadMore}
                disabled={isLoading}
                className="w-full py-3 text-center text-sm rounded-xl border"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.surfaceBorder,
                  color: colors.primary,
                }}
              >
                {isLoading ? 'Loading...' : 'Load More'}
              </button>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
