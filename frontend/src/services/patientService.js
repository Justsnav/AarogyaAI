import api from './api';

export const patientService = {
  async getProfile() {
    return await api.get('/patients/profile');
  },

  async updateProfile(profileData) {
    return await api.put('/patients/profile', profileData);
  },

  async getPrescriptions() {
    return await api.get('/patients/prescriptions');
  },

  async getOrders() {
    return await api.get('/patients/orders');
  },

  async getSafetyHistory() {
    return await api.get('/patients/safety-history');
  },

  async getPatientById(id) {
    return await api.get(`/patients/${id}`);
  },
};
