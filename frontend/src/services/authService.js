import api from './api';

export const authService = {
  async login(email, password) {
    const res = await api.post('/auth/login', { email, password });
    if (res.data?.token) {
      localStorage.setItem('aarogya_token', res.data.token);
      localStorage.setItem('aarogya_user', JSON.stringify(res.data.user));
    }
    return res;
  },

  async register(userData) {
    const res = await api.post('/auth/register', userData);
    if (res.data?.token) {
      localStorage.setItem('aarogya_token', res.data.token);
      localStorage.setItem('aarogya_user', JSON.stringify(res.data.user));
    }
    return res;
  },

  async getCurrentUser() {
    return await api.get('/auth/me');
  },

  logout() {
    localStorage.removeItem('aarogya_token');
    localStorage.removeItem('aarogya_user');
  },

  getStoredUser() {
    try {
      const u = localStorage.getItem('aarogya_user');
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  },
};
