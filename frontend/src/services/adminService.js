import api from './api';

export const adminService = {
  async getStats() {
    return await api.get('/admin/stats');
  },

  async getUsers(params) {
    return await api.get('/admin/users', { params });
  },

  async updateUser(id, data) {
    return await api.put(`/admin/users/${id}`, data);
  },

  async getAuditLogs(params) {
    return await api.get('/admin/audit-logs', { params });
  },

  async triggerSeed() {
    return await api.post('/admin/seed');
  },
};
