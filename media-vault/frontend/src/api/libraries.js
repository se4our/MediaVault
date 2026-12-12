import api from './axios';

export const librariesApi = {
  getAll: () => api.get('/libraries'),
  getOne: (id) => api.get(`/libraries/${id}`),
  create: (data) => api.post('/libraries', data),
  update: (id, data) => api.patch(`/libraries/${id}`, data),
  remove: (id) => api.delete(`/libraries/${id}`),

  addItem: (libraryId, data) => api.post(`/libraries/${libraryId}/items`, data),
  updateItem: (libraryId, itemId, data) =>
    api.patch(`/libraries/${libraryId}/items/${itemId}`, data),
  removeItem: (libraryId, itemId) =>
    api.delete(`/libraries/${libraryId}/items/${itemId}`),

  addMember: (libraryId, data) =>
    api.post(`/libraries/${libraryId}/members`, data),
  removeMember: (libraryId, memberId) =>
    api.delete(`/libraries/${libraryId}/members/${memberId}`),
};
