import api from './api';

export const activitiesAPI = {
  getAll: (params) => api.get('/activities', { params }),
  getById: (id) => api.get(`/activities/${id}`),
  getByEntity: (entityType, entityId, params) =>
    api.get(`/activities/entity/${entityType}/${entityId}`, { params }),
  getByUser: (userId, params) => api.get(`/activities/user/${userId}`, { params }),
  getDashboard: () => api.get('/activities/dashboard'),
  create: (data) => api.post('/activities', data),
  delete: (id) => api.delete(`/activities/${id}`),
  pin: (id, pinned = true) => api.patch(`/activities/${id}/pin`, { pinned }),
  bulkAction: (data) => api.post('/activities/bulk', data),
  export: (params) =>
    api.get('/activities/export', { params, responseType: params?.format === 'json' ? 'json' : 'blob' }),
};
