import api from './api';

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  getUsers: () => api.get('/auth/users'),
};

export const leadsAPI = {
  getAll: (params) => api.get('/leads', { params }),
  getById: (id) => api.get(`/leads/${id}`),
  create: (data) => api.post('/leads', data),
  update: (id, data) => api.patch(`/leads/${id}`, data),
  archive: (id) => api.patch(`/leads/archive/${id}`),
  restore: (id) => api.patch(`/leads/restore/${id}`),
  delete: (id) => api.delete(`/leads/${id}`),
  bulkAction: (data) => api.post('/leads/bulk', data),
  getDashboardStats: () => api.get('/leads/stats/dashboard'),
  importCSV: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/leads/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  exportCSV: (params) =>
    api.get('/leads/export', { params, responseType: 'blob' }),
};

export const notesAPI = {
  getByLead: (leadId) => api.get(`/leads/${leadId}/notes`),
  create: (leadId, data) => api.post(`/leads/${leadId}/notes`, data),
  update: (noteId, data) => api.patch(`/notes/${noteId}`, data),
  delete: (noteId) => api.delete(`/notes/${noteId}`),
};
