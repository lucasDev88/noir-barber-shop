import apiClient from '../lib/api/client';
import type { Service as APIService } from './apiTypes';
import type { Service } from '../types';

// Mapper from API type to frontend type
const mapService = (apiService: APIService): Service => ({
  id: apiService.id,
  name: apiService.name,
  description: apiService.description,
  price: apiService.price / 100, // Convert from cents to reais
  durationMinutes: apiService.durationMinutes,
  icon: apiService.icon,
  imageUrl: apiService.imageUrl,
  popular: apiService.popular,
});

export const serviceService = {
  async getAll(includeInactive = false): Promise<Service[]> {
    const response = await apiClient.get<APIService[]>('/services', {
      params: { includeInactive },
    });
    return response.data.map(mapService);
  },

  async getPopular(): Promise<Service[]> {
    const response = await apiClient.get<APIService[]>('/services/popular');
    return response.data.map(mapService);
  },

  async getById(id: string): Promise<Service> {
    const response = await apiClient.get<APIService>(`/services/${id}`);
    return mapService(response.data);
  },
};

export default serviceService;