import axios from 'axios';
import { store } from '../store/index.js';
import { clearCredentials, setAccessToken } from '../store/slices/authSlice.js';

const rawBaseURL = (import.meta.env.VITE_API_BASE_URL || '/api/v1').trim();
const baseURL = rawBaseURL.replace(/\/+$/, '');

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const code = error.response?.data?.code;

    const isAuthRefreshCall = originalRequest?.url?.includes('/auth/refresh');
    const isAuthLoginCall = originalRequest?.url?.includes('/auth/login');

    if (
      status === 401 &&
      code === 'TOKEN_EXPIRED' &&
      !originalRequest._retry &&
      !isAuthRefreshCall &&
      !isAuthLoginCall
    ) {
      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = apiClient.post('/auth/refresh').finally(() => {
            refreshPromise = null;
          });
        }
        const refreshRes = await refreshPromise;
        const newAccessToken = refreshRes.data?.data?.accessToken;
        if (newAccessToken) {
          store.dispatch(setAccessToken(newAccessToken));
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return apiClient(originalRequest);
        }
      } catch (_refreshErr) {
        store.dispatch(clearCredentials());
      }
    }

    return Promise.reject(error);
  }
);

export const healthCheck = async () => {
  const origin = baseURL.replace(/\/api\/v1\/?$/, '');
  const healthUrl = origin ? `${origin}/health` : '/health';
  const { data } = await axios.get(healthUrl, { timeout: 8000 });
  return data;
};
