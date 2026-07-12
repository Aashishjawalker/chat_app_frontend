import React, { createContext, useState, useEffect, useContext } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);

  useEffect(() => {
    loadToken();
  }, []);

  const loadToken = async () => {
    try {
      const storedToken = Platform.OS === 'web' 
        ? localStorage.getItem('token')
        : await SecureStore.getItemAsync('token');
      
      if (storedToken) {
        setToken(storedToken);
        api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
        const res = await api.get('/auth/me');
        setUser(res.data);
      }
    } catch (err) {
      console.error('Auth load error', err);
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    const res = await api.post('/auth/login', { username, password });
    const { token: newToken, user: userData } = res.data;
    
    if (Platform.OS === 'web') {
      localStorage.setItem('token', newToken);
    } else {
      await SecureStore.setItemAsync('token', newToken);
    }
    
    api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const signup = async (username, email, password) => {
    const res = await api.post('/auth/signup', { username, email, password });
    const { token: newToken, user: userData } = res.data;
    
    if (Platform.OS === 'web') {
      localStorage.setItem('token', newToken);
    } else {
      await SecureStore.setItemAsync('token', newToken);
    }
    
    api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const logout = async () => {
    if (Platform.OS === 'web') {
      localStorage.removeItem('token');
    } else {
      await SecureStore.deleteItemAsync('token');
    }
    api.defaults.headers.common['Authorization'] = '';
    setToken(null);
    setUser(null);
  };

  const updateUser = (updates) => {
    setUser({ ...user, ...updates });
  };

  return (
    <AuthContext.Provider value={{ user, token, login, signup, logout, updateUser, loading, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);