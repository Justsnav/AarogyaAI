import api from './api';

export const genomicService = {
  async uploadVcfFile(file) {
    const formData = new FormData();
    formData.append('vcfFile', file);

    return await api.post('/genomics/upload-vcf', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  async uploadVcfText(vcfText, fileName) {
    return await api.post('/genomics/upload-vcf', { vcfText, fileName });
  },

  async getMyProfile() {
    return await api.get('/genomics/my-profile');
  },

  async getPharmacogenes() {
    return await api.get('/genomics/pharmacogenes');
  },
};
