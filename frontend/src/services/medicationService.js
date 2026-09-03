import api from './api';

export const medicationService = {
  async getMedications(params = {}) {
    return await api.get('/medications', { params });
  },

  async getMedicationById(id) {
    return await api.get(`/medications/${id}`);
  },

  async checkSafety(data) {
    return await api.post('/safety/check', data);
  },

  async getSafetyHistory() {
    return await api.get('/safety/history');
  },
};
