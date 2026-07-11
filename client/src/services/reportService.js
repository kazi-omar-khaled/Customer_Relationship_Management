import api from './api';

const params = (filters = {}) => ({
  params: Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v !== '' && v !== null && v !== undefined)
  ),
});

export const reportsAPI = {
  getDashboard: (filters) => api.get('/reports/dashboard', params(filters)),
  getKPIs: (filters) => api.get('/reports/kpis', params(filters)),
  getLeads: (filters) => api.get('/reports/leads', params(filters)),
  getPipeline: (filters) => api.get('/reports/pipeline', params(filters)),
  getRevenue: (filters) => api.get('/reports/revenue', params(filters)),
  getSalesReps: (filters) => api.get('/reports/sales-reps', params(filters)),
  getForecast: (filters) => api.get('/reports/forecast', params(filters)),
  getActivities: (filters) => api.get('/reports/activities', params(filters)),
  getEmails: (filters) => api.get('/reports/emails', params(filters)),
  export: (filters) =>
    api.get('/reports/export', {
      ...params(filters),
      responseType: filters.format === 'json' ? 'json' : 'blob',
    }),
  runCustom: (config) => api.post('/reports/custom/run', config),
  getCustom: () => api.get('/reports/custom'),
  createCustom: (data) => api.post('/reports/custom', data),
  updateCustom: (id, data) => api.patch(`/reports/custom/${id}`, data),
  deleteCustom: (id) => api.delete(`/reports/custom/${id}`),
  duplicateCustom: (id) => api.post(`/reports/custom/${id}/duplicate`),
  getGoals: () => api.get('/reports/goals'),
  createGoal: (data) => api.post('/reports/goals', data),
  getSchedules: () => api.get('/reports/schedules'),
  createSchedule: (data) => api.post('/reports/schedules', data),
};

export default reportsAPI;
