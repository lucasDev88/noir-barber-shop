import apiClient from '../lib/api/client';
import type { Professional as APIProfessional } from './apiTypes';
import type { Professional } from '../types';

// Mapper from API type to frontend type
const mapProfessional = (apiProfessional: APIProfessional): Professional => ({
  id: apiProfessional.id,
  name: apiProfessional.user?.name || 'Profissional',
  photoUrl: apiProfessional.user?.avatarUrl || '',
  bio: apiProfessional.bio,
  role: apiProfessional.role,
  specialties: apiProfessional.specialties?.map(s => s.name) || [],
});

export const professionalService = {
  async getAll(): Promise<Professional[]> {
    const response = await apiClient.get<APIProfessional[]>('/professionals');
    return response.data.map(mapProfessional);
  },

  async getWithServices(): Promise<Professional[]> {
    const response = await apiClient.get<APIProfessional[]>('/professionals/with-services');
    return response.data.map(mapProfessional);
  },

  async getById(id: string): Promise<Professional> {
    const response = await apiClient.get<APIProfessional>(`/professionals/${id}`);
    return mapProfessional(response.data);
  },

  async getByUserId(userId: string): Promise<Professional> {
    const response = await apiClient.get<APIProfessional>(`/professionals/user/${userId}`);
    return mapProfessional(response.data);
  },

  async getAvailableSlots(professionalId: string, date: string): Promise<string[]> {
    const response = await apiClient.get<string[]>(`/professionals/${professionalId}/slots`, {
      params: { date },
    });
    return response.data;
  },
};

export default professionalService;