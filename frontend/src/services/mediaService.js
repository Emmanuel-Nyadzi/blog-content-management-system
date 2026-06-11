import api from './api';

export const mediaService = {
  list: (params) =>
    api.get('/admin/media', { params }).then((r) => r.data),

  upload: (file, altText = '', caption = '') => {
    const formData = new FormData();
    formData.append('file', file);
    if (altText) formData.append('alt_text', altText);
    if (caption) formData.append('caption', caption);

    return api.post('/admin/media', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data.data);
  },

  update: (id, data) =>
    api.patch(`/admin/media/${id}`, data).then((r) => r.data.data),

  delete: (id) =>
    api.delete(`/admin/media/${id}`),
};
