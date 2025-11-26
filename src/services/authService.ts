import { apiService } from './api';
import { User, LoginCredentials, AuthResponse } from '../types';

const BASE_URL = '/auth';

export const authService = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await apiService.post(`${BASE_URL}/login`, credentials);
    
    if (response.accessToken) {
      localStorage.setItem('sopachuy_token', response.accessToken);
      localStorage.setItem('sopachuy_refresh_token', response.refreshToken);
      localStorage.setItem('sopachuy_user', JSON.stringify(response.user));
      
      // Mantener compatibilidad con código existente
      localStorage.setItem('sopachuy_active_user', JSON.stringify(response.user));
    }
    
    return {
      token: response.accessToken, // Compatibilidad
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      user: response.user
    };
  },

  logout: async () => {
    try {
      await apiService.logout();
    } catch (error) {
      console.error('Error during logout:', error);
    }
    
    localStorage.removeItem('sopachuy_token');
    localStorage.removeItem('sopachuy_refresh_token');
    localStorage.removeItem('sopachuy_user');
    localStorage.removeItem('sopachuy_active_user');
  },

  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem('sopachuy_user') || localStorage.getItem('sopachuy_active_user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('sopachuy_token');
  },

  getProfile: async (): Promise<User> => {
    const response = await apiService.get(`${BASE_URL}/profile`);
    return response.user;
  }
};
