/**
 * Axios Instance — Centralized HTTP Client
 *
 * Configured with:
 * - Base URL from config (NestJS backend)
 * - Request interceptor: attaches JWT from MMKV storage
 * - Response interceptor: handles 401 (expired token) globally
 * - Timeout protection
 */

import axios from 'axios';
import Config from '../constants/config';
import {storage} from '../utils/storage';

const axiosInstance = axios.create({
  baseURL: Config.API_BASE_URL,
  timeout: Config.API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request Interceptor
 * Attaches the stored JWT token to every outgoing request's Authorization header.
 */
axiosInstance.interceptors.request.use(
  config => {
    const token = storage.getString(Config.STORAGE_KEYS.AUTH_TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error),
);

/**
 * Response Interceptor
 * Catches 401 responses globally — clears stored auth data so the app
 * redirects to the login screen on the next render cycle.
 */
axiosInstance.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear persisted auth
      storage.delete(Config.STORAGE_KEYS.AUTH_TOKEN);
      storage.delete(Config.STORAGE_KEYS.USER_DATA);
      // The Redux auth state will be cleared by the RootNavigator's
      // auth state listener, which checks MMKV on focus.
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;
