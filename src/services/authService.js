import { apiClient } from './apiClient.js';

let staleLogoutController = null;

export const cancelStaleLogout = () => {
  if (staleLogoutController) {
    staleLogoutController.abort();
    staleLogoutController = null;
  }
};

export const authService = {
  async register(payload) {
    cancelStaleLogout();
    const { data } = await apiClient.post('/auth/register', payload);
    return data;
  },

  async login(payload) {
    cancelStaleLogout();
    const { data } = await apiClient.post('/auth/login', payload);
    return data;
  },

  async refresh() {
    const { data } = await apiClient.post('/auth/refresh');
    return data;
  },

  async logout(options = {}) {
    const { data } = await apiClient.post('/auth/logout', undefined, options);
    return data;
  },

  logoutStaleSession() {
    cancelStaleLogout();
    const controller = new AbortController();
    staleLogoutController = controller;
    return apiClient
      .post('/auth/logout', undefined, { signal: controller.signal, timeout: 8000 })
      .catch(() => {})
      .finally(() => {
        if (staleLogoutController === controller) staleLogoutController = null;
      });
  },

  async me() {
    const { data } = await apiClient.get('/auth/me');
    return data;
  },

  async verifyEmail(token) {
    const { data } = await apiClient.post('/auth/verify-email', { token });
    return data;
  },

  async resendVerification(email) {
    const { data } = await apiClient.post('/auth/resend-verification', { email });
    return data;
  },

  async forgotPassword(email) {
    const { data } = await apiClient.post('/auth/forgot-password', { email });
    return data;
  },

  async resetPassword({ token, newPassword }) {
    const { data } = await apiClient.post('/auth/reset-password', { token, newPassword });
    return data;
  },
};
