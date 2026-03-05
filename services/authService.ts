import apiClient from './api';
import { authStorage } from '../utils/authStorage';

export const authService = {
  async login(email: string, password: string) {
    const response = await apiClient.post('/auth/login', { email, password });
    const { token, user } = response.data;
    await authStorage.setToken(token);
    await authStorage.setUser(user);
    return { token, user };
  },

  async register(data: any) {
    const response = await apiClient.post('/auth/register', data);
    const { token, user } = response.data;
    await authStorage.setToken(token);
    await authStorage.setUser(user);
    return { token, user };
  },

  async logout() {
    await authStorage.clear();
  },

  async getCurrentUser() {
    return await authStorage.getUser();
  },

  async checkAuth() {
    const token = await authStorage.getToken();
    const user = await authStorage.getUser();
    return { token, user };
  },

  async verifyToken() {
    try {
      const response = await apiClient.get('/auth/me');
      const user = response.data;
      await authStorage.setUser(user);
      return user;
    } catch (error) {
      await authStorage.clear();
      throw error;
    }
  },
};

export const profileService = {
  async getProfile() {
    return await apiClient.get('/profile');
  },

  async updateProfile(data: any) {
    const response = await apiClient.put('/profile', data);
    await authStorage.setUser(response.data);
    return response.data;
  },

  async getCompanyProfile(id: string) {
    return await apiClient.get(`/profile/company/${id}`);
  },
};

export const internshipService = {
  async getInternships() {
    return await apiClient.get('/internships');
  },

  async getInternshipById(id: string) {
    return await apiClient.get(`/internships/${id}`);
  },

  async applyToInternship(internshipId: string) {
    return await apiClient.post(`/applications/${internshipId}`);
  },

  async getMyInternships() {
    return await apiClient.get('/internships/company/my');
  },

  async createInternship(data: any) {
    return await apiClient.post('/internships', data);
  },

  async getMyApplications() {
    return await apiClient.get('/applications');
  },
};

export const applicationService = {
  async getEmployerApplications() {
    return await apiClient.get('/applications/employer');
  },

  async updateApplicationStatus(applicationId: string, status: string) {
    return await apiClient.put(`/applications/${applicationId}/status`, { status });
  },

  async getAllApplications() {
    return await apiClient.get('/applications/admin');
  },
};
