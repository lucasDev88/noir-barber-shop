export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  icon: string;
  imageUrl?: string;
  popular: boolean;
}

export interface Professional {
  id: string;
  name: string;
  photoUrl: string;
  bio: string;
  role: string;
  specialties: string[];
}

export interface Appointment {
  id: string;
  service: Service;
  professional: Professional;
  date: string; // ISO string
  time: string; // HH:mm
  status: 'SCHEDULED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
}

export interface BookingState {
  currentStep: number; // 1-6
  selectedService: Service | null;
  selectedProfessional: Professional | null;
  selectedDate: string | null; // ISO date
  selectedTime: string | null; // HH:mm
  appointment: Appointment | null;
  isReviewing: boolean;
}