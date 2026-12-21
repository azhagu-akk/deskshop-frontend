import { apiClient } from './apiClient.js';

export const userService = {
  async getProfile() {
    const { data } = await apiClient.get('/users/profile');
    return data;
  },

  async updateProfile(payload) {
    const { data } = await apiClient.patch('/users/profile', payload);
    return data;
  },

  async uploadAvatar(file) {
    const formData = new FormData();
    formData.append('avatar', file);
    const { data } = await apiClient.post('/users/profile/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async changePassword(payload) {
    const { data } = await apiClient.patch('/users/password', payload);
    return data;
  },

  async updatePreferences(payload) {
    const { data } = await apiClient.patch('/users/preferences', payload);
    return data;
  },

  async getDashboard() {
    const { data } = await apiClient.get('/users/dashboard');
    return data;
  },

  async getBookings(params = {}) {
    const { data } = await apiClient.get('/users/bookings', { params });
    return data;
  },
};
