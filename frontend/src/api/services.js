import api from './client';

export const authApi = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};

export const dashboardApi = {
  getOverview: () => api.get('/dashboard/overview'),
  getBudgetSummary: (eventId) => api.get(`/dashboard/budget/${eventId}`),
};

export const eventsApi = {
  getAll: (params) => api.get('/events', { params }),
  getById: (id) => api.get(`/events/${id}`),
  create: (data) => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  delete: (id) => api.delete(`/events/${id}`),
};

export const expensesApi = {
  getByEvent: (eventId, params) => api.get(`/expenses/event/${eventId}`, { params }),
  create: (data) => api.post('/expenses', data),
  approve: (id) => api.post(`/expenses/${id}/approve`),
  reject: (id) => api.post(`/expenses/${id}/reject`),
  delete: (id) => api.delete(`/expenses/${id}`),
};

export const participantsApi = {
  getByEvent: (eventId, params) => api.get(`/participants/event/${eventId}`, { params }),
  create: (data) => api.post('/participants', data),
  updateRsvp: (id, status) => api.put(`/participants/${id}/rsvp`, null, { params: { status } }),
  checkIn: (id) => api.post(`/participants/${id}/check-in`),
  delete: (id) => api.delete(`/participants/${id}`),
};

export const vendorsApi = {
  getAll: (params) => api.get('/vendors', { params }),
  getById: (id) => api.get(`/vendors/${id}`),
  create: (data) => api.post('/vendors', data),
  update: (id, data) => api.put(`/vendors/${id}`, data),
  delete: (id) => api.delete(`/vendors/${id}`),
};

export const tasksApi = {
  getByEvent: (eventId, params) => api.get(`/tasks/event/${eventId}`, { params }),
  create: (data) => api.post('/tasks', data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  updateStatus: (id, status) => api.put(`/tasks/${id}/status`, null, { params: { status } }),
  delete: (id) => api.delete(`/tasks/${id}`),
};

export const adminApi = {
  getUsers: () => api.get('/admin/users'),
  updateRole: (id, role) => api.put(`/admin/users/${id}/role`, null, { params: { role } }),
  updateStatus: (id, status) => api.put(`/admin/users/${id}/status`, null, { params: { status } }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
};
