import api from './api';

export const prescriptionService = {
  async createPrescription(data) {
    return await api.post('/prescriptions', data);
  },

  async getPrescriptions() {
    return await api.get('/prescriptions');
  },

  async getPrescriptionById(id) {
    return await api.get(`/prescriptions/${id}`);
  },
};
