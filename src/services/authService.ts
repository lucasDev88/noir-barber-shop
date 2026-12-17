import apiClient, { setTokens, clearTokens } from '../lib/api/client';
import type { AuthResponse, User, RegisterDTO, LoginDTO, ChangePasswordDTO } from './apiTypes';

export const authService = {
  async register(data: RegisterDTO): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/register', data);
    setTokens(response.data.tokens.accessToken, response.data.tokens.refreshToken);
    return response.data;
  },

  async login(data: LoginDTO): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/login', data);
    setTokens(response.data.tokens.accessToken, response.data.tokens.refreshToken);
    return response.data;
  },

  async refreshToken(): Promise<{ accessToken: string; refreshToken: string }> {
    const refreshToken = localStorage.getItem('noir_refresh_token');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }
    const response = await apiClient.post<{ accessToken: string; refreshToken: string }>('/auth/refresh', { refreshToken });
    setTokens(response.data.accessToken, response.data.refreshToken);
    return response.data;
  },

  async getMe(): Promise<User> {
    const response = await apiClient.get<User>('/auth/me');
    return response.data;
  },

  async changePassword(data: ChangePasswordDTO): Promise<void> {
    await apiClient.put('/auth/change-password', data);
  },

  logout(): void {
    clearTokens();
  },
};

export default authService;