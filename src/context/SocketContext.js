import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { API_BASE_URL } from '../utils/constants';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { token, isAuthenticated } = useAuth();
  const [connected, setConnected] = useState(false);
  const [typingUsers, setTypingUsers] = useState({});
  const socketRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setConnected(false);
      return;
    }

    const socket = io(API_BASE_URL, {
      auth: { token },
      transports: ['websocket'],
      extraHeaders: {
        'bypass-tunnel-reminder': 'true',
        'X-Pinggy-No-Screen': 'true'
      },
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', (err) => console.error('Socket error', err.message));
    socket.on('typing', ({ userId, isTyping }) => {
      setTypingUsers(prev => ({ ...prev, [userId]: isTyping }));
    });

    return () => socket.disconnect();
  }, [isAuthenticated, token]);

  const sendTyping = (receiverId, isTyping) => {
    socketRef.current?.emit('typing', { receiverId, isTyping });
  };

  const sendReadReceipt = (messageId, senderId) => {
    socketRef.current?.emit('message_read', { messageId, senderId });
  };

  const sendDeliveredReceipt = (messageId, senderId) => {
    socketRef.current?.emit('message_delivered', { messageId, senderId });
  };

  return (
    <SocketContext.Provider value={{ 
      socket: socketRef.current, 
      connected, 
      typingUsers,
      sendTyping,
      sendReadReceipt,
      sendDeliveredReceipt
    }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);