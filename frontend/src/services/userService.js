import api from './api';

export const userService = {
  list: (params) =>
    api.get('/admin/users', { params }).then((r) => r.data),

  get: (id) =>
    api.get(`/admin/users/${id}`).then((r) => r.data.data),

  update: (id, data) =>
    api.patch(`/admin/users/${id}`, data).then((r) => r.data.data),

  delete: (id) =>
    api.delete(`/admin/users/${id}`),

  dashboard: () =>
    api.get('/admin/dashboard').then((r) => r.data.data),
};
