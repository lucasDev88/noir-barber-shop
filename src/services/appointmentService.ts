import apiClient from '../lib/api/client';
import type { Appointment as APIAppointment, CreateAppointmentDTO, UpdateAppointmentDTO, AppointmentFilters } from './apiTypes';
import type { Appointment, Service, Professional } from '../types';
import { serviceService } from './serviceService';
import { professionalService } from './professionalService';

// Mapper from API type to frontend type
const mapAppointment = async (apiAppointment: APIAppointment): Promise<Appointment> => {
  // Fetch related service and professional if not included
  let service: Service | undefined = apiAppointment.service as unknown as Service;
  let professional: Professional | undefined = apiAppointment.professional as unknown as Professional;

  if (!service && apiAppointment.serviceId) {
    service = await serviceService.getById(apiAppointment.serviceId);
  }
  if (!professional && apiAppointment.professionalId) {
    professional = await professionalService.getById(apiAppointment.professionalId);
  }

  return {
    id: apiAppointment.id,
    service: service!,
    professional: professional!,
    date: apiAppointment.date.split('T')[0], // Extract date part
    time: apiAppointment.time,
    status: apiAppointment.status,
  };
};

export const appointmentService = {
  async create(data: CreateAppointmentDTO): Promise<Appointment> {
    const response = await apiClient.post<APIAppointment>('/appointments', data);
    return mapAppointment(response.data);
  },

  async getAll(filters?: AppointmentFilters): Promise<Appointment[]> {
    const response = await apiClient.get<APIAppointment[]>('/appointments', { params: filters });
    return Promise.all(response.data.map(mapAppointment));
  },

  async getById(id: string): Promise<Appointment> {
    const response = await apiClient.get<APIAppointment>(`/appointments/${id}`);
    return mapAppointment(response.data);
  },

  async getByClient(clientId: string): Promise<Appointment[]> {
    const response = await apiClient.get<APIAppointment[]>(`/appointments/client/${clientId}`);
    return Promise.all(response.data.map(mapAppointment));
  },

  async getByProfessional(professionalId: string): Promise<Appointment[]> {
    const response = await apiClient.get<APIAppointment[]>(`/appointments/professional/${professionalId}`);
    return Promise.all(response.data.map(mapAppointment));
  },

  async update(id: string, data: UpdateAppointmentDTO): Promise<Appointment> {
    const response = await apiClient.put<APIAppointment>(`/appointments/${id}`, data);
    return mapAppointment(response.data);
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/appointments/${id}`);
  },
};

export default appointmentService;