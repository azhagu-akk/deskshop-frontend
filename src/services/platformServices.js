import { apiClient } from './apiClient.js';

export const workspaceService = {
  list: (params = {}) => apiClient.get('/workspaces', { params }).then((r) => r.data),
  detail: (idOrSlug) => apiClient.get(`/workspaces/${idOrSlug}`).then((r) => r.data),
  compare: (workspaceIds) => apiClient.post('/workspaces/compare', { workspaceIds }).then((r) => r.data),
  create: (payload) => apiClient.post('/workspaces', payload).then((r) => r.data),
  update: (id, payload) => apiClient.patch(`/workspaces/${id}`, payload).then((r) => r.data),
  remove: (id) => apiClient.delete(`/workspaces/${id}`).then((r) => r.data),
  publish: (id, isPublished) => apiClient.patch(`/workspaces/${id}/publish`, { isPublished }).then((r) => r.data),
  uploadImages: (id, files) => {
    const fd = new FormData();
    files.forEach((f) => fd.append('images', f));
    return apiClient
      .post(`/workspaces/${id}/images`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data);
  },
  deleteImage: (id, imageId) => apiClient.delete(`/workspaces/${id}/images/${imageId}`).then((r) => r.data),
  setPrimaryImage: (id, imageId) =>
    apiClient.patch(`/workspaces/${id}/images/${imageId}/primary`).then((r) => r.data),
};

export const amenityService = {
  list: (params = {}) => apiClient.get('/amenities', { params }).then((r) => r.data),
  create: (payload) => apiClient.post('/amenities', payload).then((r) => r.data),
  update: (id, payload) => apiClient.patch(`/amenities/${id}`, payload).then((r) => r.data),
  toggle: (id, isActive) => apiClient.patch(`/amenities/${id}/toggle`, { isActive }).then((r) => r.data),
};

export const optionService = {
  list: (params = {}) => apiClient.get('/options', { params }).then((r) => r.data),
  create: (payload) => apiClient.post('/options', payload).then((r) => r.data),
  update: (id, payload) => apiClient.patch(`/options/${id}`, payload).then((r) => r.data),
  toggle: (id, isActive) => apiClient.patch(`/options/${id}/toggle`, { isActive }).then((r) => r.data),
};

export const searchService = {
  workspaces: (params = {}) => apiClient.get('/search/workspaces', { params }).then((r) => r.data),
  suggestions: (q) => apiClient.get('/search/suggestions', { params: { q } }).then((r) => r.data),
  categories: () => apiClient.get('/search/categories').then((r) => r.data),
};

export const recommendationService = {
  match: (payload) => apiClient.post('/recommendations/match', payload).then((r) => r.data),
  me: () => apiClient.get('/recommendations/me').then((r) => r.data),
};

export const availabilityService = {
  getForDate: (workspaceId, date) =>
    apiClient.get(`/availability/${workspaceId}`, { params: { date } }).then((r) => r.data),
  check: (workspaceId, payload) =>
    apiClient.post(`/availability/${workspaceId}/check`, payload).then((r) => r.data),
  block: (workspaceId, payload) =>
    apiClient.post(`/availability/${workspaceId}/block`, payload).then((r) => r.data),
  unblock: (workspaceId, slotId) =>
    apiClient.delete(`/availability/${workspaceId}/block/${slotId}`).then((r) => r.data),
  occupancy: (workspaceId, params = {}) =>
    apiClient.get(`/availability/${workspaceId}/occupancy`, { params }).then((r) => r.data),
};

export const bookingService = {
  create: (payload) => apiClient.post('/bookings', payload).then((r) => r.data),
  myBookings: (params = {}) => apiClient.get('/bookings/me', { params }).then((r) => r.data),
  ownerBookings: (params = {}) => apiClient.get('/bookings/owner', { params }).then((r) => r.data),
  approve: (id, note) => apiClient.patch(`/bookings/${id}/approve`, { note }).then((r) => r.data),
  reject: (id, reason) => apiClient.patch(`/bookings/${id}/reject`, { reason }).then((r) => r.data),
  cancel: (id, reason) => apiClient.patch(`/bookings/${id}/cancel`, { reason }).then((r) => r.data),
  complete: (id) => apiClient.patch(`/bookings/${id}/complete`).then((r) => r.data),
};

export const inquiryService = {
  create: (payload) => apiClient.post('/inquiries', payload).then((r) => r.data),
  myInquiries: (params = {}) => apiClient.get('/inquiries/me', { params }).then((r) => r.data),
  ownerInquiries: (params = {}) => apiClient.get('/inquiries/owner', { params }).then((r) => r.data),
  reply: (id, message) => apiClient.post(`/inquiries/${id}/reply`, { message }).then((r) => r.data),
  updateStatus: (id, status) => apiClient.patch(`/inquiries/${id}/status`, { status }).then((r) => r.data),
  convert: (id, payload) => apiClient.post(`/inquiries/${id}/convert-to-booking`, payload).then((r) => r.data),
};

export const meetingService = {
  slots: (workspaceId, date) => apiClient.get(`/meetings/slots/${workspaceId}`, { params: { date } }).then((r) => r.data),
  create: (payload) => apiClient.post('/meetings', payload).then((r) => r.data),
  myMeetings: (params = {}) => apiClient.get('/meetings/me', { params }).then((r) => r.data),
  ownerMeetings: (params = {}) => apiClient.get('/meetings/owner', { params }).then((r) => r.data),
  approve: (id, payload) => apiClient.patch(`/meetings/${id}/approve`, payload).then((r) => r.data),
  reject: (id, responseNote) => apiClient.patch(`/meetings/${id}/reject`, { responseNote }).then((r) => r.data),
  cancel: (id) => apiClient.patch(`/meetings/${id}/cancel`).then((r) => r.data),
};

export const notificationService = {
  list: (params = {}) => apiClient.get('/notifications', { params }).then((r) => r.data),
  unreadCount: () => apiClient.get('/notifications/unread-count').then((r) => r.data),
  markRead: (id) => apiClient.patch(`/notifications/${id}/read`).then((r) => r.data),
  markAllRead: () => apiClient.patch('/notifications/read-all').then((r) => r.data),
  remove: (id) => apiClient.delete(`/notifications/${id}`).then((r) => r.data),
};

export const favoriteService = {
  list: (params = {}) => apiClient.get('/favorites', { params }).then((r) => r.data),
  ids: () => apiClient.get('/favorites/ids').then((r) => r.data),
  add: (workspaceId) => apiClient.post(`/favorites/${workspaceId}`).then((r) => r.data),
  remove: (workspaceId) => apiClient.delete(`/favorites/${workspaceId}`).then((r) => r.data),
};

export const reviewService = {
  forWorkspace: (workspaceId, params = {}) =>
    apiClient.get(`/reviews/workspace/${workspaceId}`, { params }).then((r) => r.data),
  create: (formData) =>
    apiClient
      .post('/reviews', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  reply: (id, message) => apiClient.post(`/reviews/${id}/reply`, { message }).then((r) => r.data),
  report: (id, reason) => apiClient.post(`/reviews/${id}/report`, { reason }).then((r) => r.data),
};

export const adminService = {
  dashboard: () => apiClient.get('/admin/dashboard').then((r) => r.data),
  users: (params = {}) => apiClient.get('/admin/users', { params }).then((r) => r.data),
  setUserStatus: (id, payload) => apiClient.patch(`/admin/users/${id}/status`, payload).then((r) => r.data),
  owners: (params = {}) => apiClient.get('/admin/owners', { params }).then((r) => r.data),
  ownerDetails: (id) => apiClient.get(`/admin/owners/${id}/details`).then((r) => r.data),
  deleteOwnerDocument: (ownerId, docId) =>
    apiClient.delete(`/admin/owners/${ownerId}/documents/${docId}`).then((r) => r.data),
  verifyOwner: (id, payload) => apiClient.patch(`/admin/owners/${id}/verify`, payload).then((r) => r.data),
  workspaces: (params = {}) => apiClient.get('/admin/workspaces', { params }).then((r) => r.data),
  verifyWorkspace: (id, payload) => apiClient.patch(`/admin/workspaces/${id}/verify`, payload).then((r) => r.data),
  categories: () => apiClient.get('/admin/categories').then((r) => r.data),
  createCategory: (payload) => apiClient.post('/admin/categories', payload).then((r) => r.data),
  bookings: (params = {}) => apiClient.get('/admin/bookings', { params }).then((r) => r.data),
  reviews: (params = {}) => apiClient.get('/admin/reviews', { params }).then((r) => r.data),
  moderateReview: (id, payload) => apiClient.patch(`/admin/reviews/${id}/moderate`, payload).then((r) => r.data),
  auditLogs: (params = {}) => apiClient.get('/admin/audit-logs', { params }).then((r) => r.data),
  settings: () => apiClient.get('/admin/settings').then((r) => r.data),
  updateSettings: (payload) => apiClient.patch('/admin/settings', payload).then((r) => r.data),
};

export const analyticsService = {
  ownerOverview: (params = {}) => apiClient.get('/analytics/owner/overview', { params }).then((r) => r.data),
  ownerExportCsv: (params = {}) => apiClient.get('/analytics/owner/export', { params, responseType: 'blob' }),
  adminOverview: (params = {}) => apiClient.get('/analytics/admin/overview', { params }).then((r) => r.data),
  adminExportCsv: (params = {}) => apiClient.get('/analytics/admin/export', { params, responseType: 'blob' }),
};
