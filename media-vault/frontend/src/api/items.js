import api from './axios';

export const itemsApi = {
  getAll: (params) => api.get('/items', { params }),
  getOne: (id) => api.get(`/items/${id}`),
  create: (data) => api.post('/items', data),
  update: (id, data) => api.patch(`/items/${id}`, data),
  remove: (id) => api.delete(`/items/${id}`),
  uploadCover: (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/items/${id}/cover`, formData);
  },
};
