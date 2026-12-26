import axios from 'axios';
import { storage } from '../utils/storage.js';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8085/smartcity',
  timeout: 30000,
});

// Attach the JWT to every request.
api.interceptors.request.use((config) => {
  const token = storage.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// A 401 on a protected call means the token is no longer valid: tell the app to sign out.
// Sign-in/sign-up/activation also return 401/4xx for ordinary reasons (wrong password), so skip those.
const PUBLIC_CALLS = ['/auth/user/signin', '/auth/user/signup', '/auth/activate-account'];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response ? error.response.status : null;
    const url = (error.config && error.config.url) || '';
    const isPublic = PUBLIC_CALLS.some((path) => url.includes(path));
    if (status === 401 && !isPublic && storage.getToken()) {
      storage.clear();
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(error);
  }
);

// Every backend response is wrapped as { status, message, data }.
export const unwrap = (response) => response.data?.data;
