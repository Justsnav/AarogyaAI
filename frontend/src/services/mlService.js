import api from './api';

export const mlService = {
  async predictAdrRisk(data) {
    return await api.post('/ml/predict-adr', data);
  },

  async predictDose(data) {
    return await api.post('/ml/predict-dose', data);
  },

  async getModelMetrics() {
    return await api.get('/ml/metrics');
  },
};
