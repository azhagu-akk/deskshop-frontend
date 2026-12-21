import { apiClient } from './apiClient.js';

export const ownerService = {
  async getProfile() {
    const { data } = await apiClient.get('/owners/profile');
    return data;
  },

  async saveOnboarding(payload) {
    const { data } = await apiClient.post('/owners/onboarding', payload);
    return data;
  },

  async updateProfile(payload) {
    const { data } = await apiClient.patch('/owners/profile', payload);
    return data;
  },

  async uploadDocument({ docType, file }) {
    const formData = new FormData();
    formData.append('docType', docType);
    formData.append('document', file);
    const { data } = await apiClient.post('/owners/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async deleteDocument(docId) {
    const { data } = await apiClient.delete(`/owners/documents/${docId}`);
    return data;
  },

  async getDashboard() {
    const { data } = await apiClient.get('/owners/dashboard');
    return data;
  },

  async getWorkspaces(params = {}) {
    const { data } = await apiClient.get('/owners/workspaces', { params });
    return data;
  },
};
