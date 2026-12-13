import api from './axios';

export const loansApi = {
  getAll: () => api.get('/loans'),
  getOne: (id) => api.get(`/loans/${id}`),
  create: (data) => api.post('/loans', data),
  returnLoan: (id) => api.patch(`/loans/${id}/return`),
  remove: (id) => api.delete(`/loans/${id}`),
};
