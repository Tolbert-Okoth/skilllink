import api from './api.js';

// Get all notifications
const getNotifications = () => {
  return api.get('/notifications');
};

// Mark a single notification as read
const markAsRead = (id) => {
  return api.put(`/notifications/${id}/read`);
};

// Mark all notifications as read
const markAllAsRead = () => {
  return api.put('/notifications/read-all');
};

const notificationService = {
  getNotifications,
  markAsRead,
  markAllAsRead,
};

export default notificationService;