import axiosClient from '../api/axiosClient';

/**
 * Service managing in-app notifications
 */
const notificationService = {
  /**
   * Fetch active notifications for logged-in user
   */
  getNotifications: async () => {
    return await axiosClient.get('/notifications');
  },

  /**
   * Mark a notification as read
   * @param {string} id 
   */
  markAsRead: async (id) => {
    return await axiosClient.put(`/notifications/${id}/read`);
  },

  /**
   * Mark all notifications as read
   */
  markAllAsRead: async () => {
    return await axiosClient.put('/notifications/read-all');
  }
};

export default notificationService;
