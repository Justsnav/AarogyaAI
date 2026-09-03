import api from './api';

export const doctorService = {
  async getProfile() {
    return await api.get('/doctors/profile');
  },

  async updateProfile(data) {
    return await api.put('/doctors/profile', data);
  },

  async getDoctorsList() {
    return await api.get('/doctors/public-list');
  },

  async getDashboard() {
    return await api.get('/doctors/dashboard');
  },
};
