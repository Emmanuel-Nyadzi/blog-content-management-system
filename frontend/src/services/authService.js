import api from './api';

export const authService = {
  login: (email, password) =>
    api.post('/auth/login', { email, password }).then((r) => r.data.data),

  register: (data) =>
    api.post('/auth/register', data).then((r) => r.data.data),

  logout: () =>
    api.post('/auth/logout'),

  me: () =>
    api.get('/auth/me').then((r) => r.data.data),

  updateProfile: (data) =>
    api.patch('/profile', data).then((r) => r.data.data),
};
