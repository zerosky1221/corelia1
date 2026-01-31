import { apiClient } from './client';

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  actionUrl?: string;
  actionText?: string;
  referenceType?: string;
  referenceId?: string;
  read: boolean;
  readAt?: string;
  data?: Record<string, any>;
  imageUrl?: string;
  createdAt: string;
}

export interface NotificationsResponse {
  data: Notification[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface UnreadCountResponse {
  count: number;
}

export const notificationsApi = {
  async getNotifications(options?: {
    page?: number;
    limit?: number;
    unreadOnly?: boolean;
  }): Promise<NotificationsResponse> {
    const params = new URLSearchParams();
    if (options?.page) params.append('page', options.page.toString());
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.unreadOnly) params.append('unreadOnly', 'true');

    const queryString = params.toString();
    const url = queryString ? `/notifications?${queryString}` : '/notifications';

    const response = await apiClient.get<{
      success: boolean;
      data: Notification[];
      pagination: NotificationsResponse['pagination'];
    }>(url);

    return {
      data: response.data,
      pagination: response.pagination,
    };
  },

  async getUnreadCount(): Promise<number> {
    const response = await apiClient.get<{
      success: boolean;
      data: UnreadCountResponse;
    }>('/notifications/unread-count');
    return response.data.count;
  },

  async markAsRead(notificationId: string): Promise<void> {
    await apiClient.put(`/notifications/${notificationId}/read`, {});
  },

  async markAllAsRead(): Promise<number> {
    const response = await apiClient.put<{
      success: boolean;
      data: { count: number };
    }>('/notifications/read-all', {});
    return response.data.count;
  },
};

// Notification type helpers
export const NOTIFICATION_TYPE_ICONS: Record<string, string> = {
  deal_created: 'package',
  deal_accepted: 'check-circle',
  deal_paid: 'dollar-sign',
  deal_shipped: 'truck',
  deal_delivered: 'inbox',
  deal_completed: 'check-circle-2',
  deal_cancelled: 'x-circle',
  deal_disputed: 'alert-triangle',
  auction_started: 'play',
  auction_ending_soon: 'clock',
  auction_outbid: 'trending-up',
  auction_won: 'trophy',
  auction_lost: 'frown',
  auction_ended: 'stop-circle',
  new_message: 'message-circle',
  new_review: 'star',
  verification_approved: 'shield-check',
  verification_rejected: 'shield-x',
  trust_score_updated: 'trending-up',
  system_announcement: 'bell',
};

export const getNotificationIcon = (type: string): string => {
  return NOTIFICATION_TYPE_ICONS[type] || 'bell';
};
