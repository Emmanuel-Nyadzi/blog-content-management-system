import api from './api';

export const categoryService = {
  list: () =>
    api.get('/categories').then((r) => r.data.data),

  get: (slug) =>
    api.get(`/categories/${slug}`).then((r) => r.data.data),

  create: (data) =>
    api.post('/admin/categories', data).then((r) => r.data.data),

  update: (id, data) =>
    api.put(`/admin/categories/${id}`, data).then((r) => r.data.data),

  delete: (id) =>
    api.delete(`/admin/categories/${id}`),
};
