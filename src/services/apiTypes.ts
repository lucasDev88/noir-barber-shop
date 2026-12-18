// API Response types matching backend

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number; // in cents
  durationMinutes: number;
  icon: string;
  imageUrl?: string;
  popular: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProfessionalSpecialty {
  id: string;
  name: string;
}

export interface Availability {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

export interface Professional {
  id: string;
  userId: string;
  bio: string;
  role: string;
  user: {
    id: string;
    email: string;
    name: string;
    phone?: string;
    avatarUrl?: string;
    role: string;
  };
  specialties: ProfessionalSpecialty[];
  services: Array<{ service: Service }>;
  availabilities: Availability[];
  createdAt: string;
  updatedAt: string;
}

export interface Appointment {
  id: string;
  clientId: string;
  professionalId: string;
  serviceId: string;
  date: string; // ISO date string
  time: string; // HH:mm
  status: 'SCHEDULED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  notes?: string;
  client?: {
    id: string;
    email: string;
    name: string;
    phone?: string;
    avatarUrl?: string;
    role: string;
  };
  professional?: Professional;
  service?: Service;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  avatarUrl?: string;
  role: 'CLIENT' | 'PROFESSIONAL' | 'ADMIN';
  createdAt: string;
  updatedAt: string;
}

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: User;
  tokens: Tokens;
}

// DTOs for requests
export interface RegisterDTO {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role?: 'CLIENT' | 'PROFESSIONAL' | 'ADMIN';
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface ChangePasswordDTO {
  currentPassword: string;
  newPassword: string;
}

export interface CreateAppointmentDTO {
  clientId: string;
  professionalId: string;
  serviceId: string;
  date: string; // ISO date string
  time: string; // HH:mm
  notes?: string;
}

export interface UpdateAppointmentDTO {
  date?: string;
  time?: string;
  status?: 'SCHEDULED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  notes?: string;
  clientId?: string;
  professionalId?: string;
  serviceId?: string;
}

export interface AppointmentFilters {
  clientId?: string;
  professionalId?: string;
  serviceId?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}