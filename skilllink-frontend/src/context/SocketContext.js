import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import useAuth from '../hooks/useAuth.js';
import { useNotifications } from './NotificationContext.js'; // 👈 1. IMPORT

const SocketContext = createContext();

export const useSocket = () => {
  return useContext(SocketContext);
};

const SOCKET_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useAuth();
  const { addNotification } = useNotifications(); // 👈 2. GET NOTIFICATION HANDLER

  useEffect(() => {
    if (user) {
      // 👈 3. PASS TOKEN FOR AUTHENTICATION
      const newSocket = io(SOCKET_URL, {
        auth: {
          token: localStorage.getItem('skillLinkToken')
        }
      });

      newSocket.on('connect', () => {
        console.log('Socket connected:', newSocket.id);
      });

      newSocket.on('connect_error', (err) => {
        console.error('Socket connection error:', err.message);
      });

      // 👈 4. LISTEN FOR NEW NOTIFICATIONS
      newSocket.on('new_notification', (notification) => {
        addNotification(notification);
      });
      // === END OF UPDATE ===
      
      setSocket(newSocket);

      return () => {
        newSocket.off('new_notification');
        newSocket.close();
      };
    } else {
      if (socket) {
        socket.close();
        setSocket(null);
      }
    }
  }, [user, addNotification]); // 👈 5. ADD DEPENDENCY

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};