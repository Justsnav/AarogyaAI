import api from './api';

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
