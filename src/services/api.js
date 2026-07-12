import axios from 'axios';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL } from '../utils/constants';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 10000,
  headers: { 
    'Content-Type': 'application/json',
    'bypass-tunnel-reminder': 'true',
    'X-Pinggy-No-Screen': 'true'
  }
});

api.interceptors.request.use(async (config) => {
  const token = Platform.OS === 'web' 
    ? localStorage.getItem('token')
    : await SecureStore.getItemAsync('token');
  
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
    }
    return Promise.reject(error);
  }
);

export default api;