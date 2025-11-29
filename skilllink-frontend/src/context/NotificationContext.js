import React, { createContext, useContext, useState, useEffect } from 'react';
import useAuth from '../hooks/useAuth.js';
import notificationService from '../services/notificationService.js';
import { toast } from 'react-toastify';
import NotificationToast from '../components/common/NotificationToast.js';

const NotificationContext = createContext();

export const useNotifications = () => {
  return useContext(NotificationContext);
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    // Fetch notifications when user logs in
    if (user) {
      fetchNotifications();
    } else {
      // Clear notifications when user logs out
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [user]);

  // Calculate unread count whenever notifications change
  useEffect(() => {
    const count = notifications.filter(n => !n.isRead).length;
    setUnreadCount(count);
  }, [notifications]);

  const fetchNotifications = async () => {
    try {
      const { data } = await notificationService.getNotifications();
      setNotifications(data);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  };

  /**
   * Adds a new notification from a socket event
   * and displays a toast.
   */
  const addNotification = (newNotification) => {
    // Add to state
    setNotifications(prev => [newNotification, ...prev]);
    
    // Show toast pop-up
    toast(<NotificationToast notification={newNotification} />);
  };

  const markAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      // Update state locally
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, isRead: true } : n)
      );
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      // Update state locally
      setNotifications(prev => 
        prev.map(n => n.isRead ? n : { ...n, isRead: true })
      );
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  return (
    <NotificationContext.Provider 
      value={{ 
        notifications, 
        unreadCount, 
        addNotification,
        markAsRead,
        markAllAsRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};