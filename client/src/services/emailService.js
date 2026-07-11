import api from './api';

export const emailAccountsAPI = {
  create: (data) => api.post('/email/accounts', data),
  getAll: () => api.get('/email/accounts'),
  update: (id, data) => api.patch(`/email/accounts/${id}`, data),
  delete: (id) => api.delete(`/email/accounts/${id}`),
};

export const emailsAPI = {
  send: (formData) =>
    api.post('/email/send', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  saveDraft: (formData) =>
    api.post('/email/draft', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  updateDraft: (id, formData) =>
    api.patch(`/email/draft/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  schedule: (formData) =>
    api.post('/email/schedule', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getAll: (params) => api.get('/email', { params }),
  getById: (id) => api.get(`/email/${id}`),
  delete: (id) => api.delete(`/email/${id}`),
  bulkAction: (data) => api.post('/email/bulk', data),
  getDashboard: () => api.get('/email/dashboard'),
};

export const emailTemplatesAPI = {
  create: (data) => api.post('/email/templates', data),
  getAll: (params) => api.get('/email/templates', { params }),
  update: (id, data) => api.patch(`/email/templates/${id}`, data),
  delete: (id) => api.delete(`/email/templates/${id}`),
  duplicate: (id) => api.post(`/email/templates/${id}/duplicate`),
};
