import api from './api';

export const postService = {
  // Public
  list: (params) =>
    api.get('/posts', { params }).then((r) => r.data),

  get: (slug) =>
    api.get(`/posts/${slug}`).then((r) => r.data.data),

  // Admin
  adminList: (params) =>
    api.get('/admin/posts', { params }).then((r) => r.data),

  adminGet: (id) =>
    api.get(`/admin/posts/${id}`).then((r) => r.data.data),

  create: (data) =>
    api.post('/admin/posts', data).then((r) => r.data.data),

  update: (id, data) =>
    api.put(`/admin/posts/${id}`, data).then((r) => r.data.data),

  delete: (id) =>
    api.delete(`/admin/posts/${id}`),
};
