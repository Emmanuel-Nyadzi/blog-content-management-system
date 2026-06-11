import api from './api';

export const commentService = {
  listForPost: (slug, params) =>
    api.get(`/posts/${slug}/comments`, { params }).then((r) => r.data),

  create: (data) =>
    api.post('/comments', data).then((r) => r.data),

  adminList: (params) =>
    api.get('/admin/comments', { params }).then((r) => r.data),

  updateStatus: (id, status) =>
    api.patch(`/admin/comments/${id}/status`, { status }).then((r) => r.data.data),

  delete: (id) =>
    api.delete(`/admin/comments/${id}`),
};
