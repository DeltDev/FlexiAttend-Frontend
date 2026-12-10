import axios from 'axios';
import { toApiError } from './errors';

export const TOKEN_KEY = 'flexi.token';
export const USER_KEY = 'flexi.user';

export const http = axios.create({
  // Relative '/api': Vite proxies auth->3001, attendance->3002 in dev;
  // nginx does the same in Docker. Override only via env if ports move.
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  timeout: 15_000,
});

// Request: attach the token when a session exists.
http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response: one place that turns a failure into ApiError and sends a
// dead session back to the login screen.
http.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError = toApiError(error);
    if (apiError.status === 401 && !location.pathname.startsWith('/login')) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      location.assign('/login?expired=1');
    }
    return Promise.reject(apiError);
  },
);
