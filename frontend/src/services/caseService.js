import api from './api';

export const caseService = {
  async getAllCases(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, value);
      }
    });
    
    const response = await api.get(`/cases?${params.toString()}`);
    return response.data;
  },

  async getFeaturedCases() {
    const response = await api.get('/cases/featured');
    return response.data;
  },

  async getCategories() {
    const response = await api.get('/cases/categories');
    return response.data;
  },

  async getCaseById(id) {
    const response = await api.get(`/cases/${id}`);
    return response.data;
  },

  async getCaseItems(id) {
    const response = await api.get(`/cases/${id}/items`);
    return response.data;
  },

  async getUserCaseHistory(page = 1, limit = 20) {
    const response = await api.get(`/cases/history?page=${page}&limit=${limit}`);
    return response.data;
  },
};
