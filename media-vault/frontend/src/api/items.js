import api from './axios';

export const itemsApi = {
  getAll: () => api.get('/items'),
  getOne: (id) => api.get(`/items/${id}`),
  create: (data) => api.post('/items', data),
  update: (id, data) => api.patch(`/items/${id}`, data),
  remove: (id) => api.delete(`/items/${id}`),
};
