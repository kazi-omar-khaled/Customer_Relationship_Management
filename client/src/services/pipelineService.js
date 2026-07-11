import api from './api';

export const pipelinesAPI = {
  getAll: () => api.get('/pipelines'),
  getById: (id) => api.get(`/pipelines/${id}`),
  create: (data) => api.post('/pipelines', data),
  update: (id, data) => api.patch(`/pipelines/${id}`, data),
  delete: (id) => api.delete(`/pipelines/${id}`),
};

export const stagesAPI = {
  getAll: (params) => api.get('/stages', { params }),
  create: (data) => api.post('/stages', data),
  update: (id, data) => api.patch(`/stages/${id}`, data),
  delete: (id) => api.delete(`/stages/${id}`),
  reorder: (data) => api.patch('/stages/reorder', data),
};

export const dealsAPI = {
  getAll: (params) => api.get('/deals', { params }),
  getKanban: (params) => api.get('/deals/kanban', { params }),
  getById: (id) => api.get(`/deals/${id}`),
  create: (data) => api.post('/deals', data),
  update: (id, data) => api.patch(`/deals/${id}`, data),
  move: (id, data) => api.patch(`/deals/move/${id}`, data),
  close: (id, data) => api.patch(`/deals/close/${id}`, data),
  archive: (id) => api.patch(`/deals/archive/${id}`),
  restore: (id) => api.patch(`/deals/restore/${id}`),
  delete: (id) => api.delete(`/deals/${id}`),
  bulkAction: (data) => api.post('/deals/bulk', data),
  getDashboardStats: () => api.get('/deals/stats/dashboard'),
};

export const dealNotesAPI = {
  getByDeal: (dealId) => api.get(`/deals/${dealId}/notes`),
  create: (dealId, data) => api.post(`/deals/${dealId}/notes`, data),
  update: (noteId, data) => api.patch(`/deal-notes/${noteId}`, data),
  delete: (noteId) => api.delete(`/deal-notes/${noteId}`),
};

export const attachmentsAPI = {
  getByDeal: (dealId) => api.get(`/deals/${dealId}/attachments`),
  upload: (dealId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/deals/${dealId}/attachments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  download: (dealId, attachmentId) =>
    api.get(`/deals/${dealId}/attachments/${attachmentId}/download`, { responseType: 'blob' }),
  delete: (dealId, attachmentId) => api.delete(`/deals/${dealId}/attachments/${attachmentId}`),
};
