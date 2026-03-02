import apiClient from '../api/client';
import { storage } from '../utils/storage';

export const authService = {
  async register(userData) {
    const response = await apiClient.post('/auth/register', userData);
    await storage.setToken(response.data.token);
    await storage.setUser(response.data.user);
    return response.data;
  },

  async login(credentials) {
    const response = await apiClient.post('/auth/login', credentials);
    await storage.setToken(response.data.token);
    await storage.setUser(response.data.user);
    return response.data;
  },

  async logout() {
    await storage.clear();
  },

  async getCurrentUser() {
    return await storage.getUser();
  },
};
