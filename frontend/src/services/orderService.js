import api from './api';

export const orderService = {
  async createOrder(data) {
    return await api.post('/orders', data);
  },

  async getOrders() {
    return await api.get('/orders');
  },
};

export const reportService = {
  async generateReport(data) {
    return await api.post('/reports/generate', data);
  },

  async getReports() {
    return await api.get('/reports');
  },

  async getReportById(id) {
    return await api.get(`/reports/${id}`);
  },
};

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
