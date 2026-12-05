import { create } from 'zustand';
import type { Service, Professional, Appointment } from '../types';

export interface BookingState {
  currentStep: number;
  selectedService: Service | null;
  selectedProfessional: Professional | null;
  selectedDate: string | null;
  selectedTime: string | null;
  appointment: Appointment | null;
  isReviewing: boolean;
}

interface BookingStore extends BookingState {
  setCurrentStep: (step: number) => void;
  setSelectedService: (service: Service) => void;
  setSelectedProfessional: (professional: Professional) => void;
  setSelectedDate: (date: string) => void;
  setSelectedTime: (time: string) => void;
  setAppointment: (appointment: Appointment) => void;
  setIsReviewing: (isReviewing: boolean) => void;
  resetBooking: () => void;
}

const initialState: BookingState = {
  currentStep: 1,
  selectedService: null,
  selectedProfessional: null,
  selectedDate: null,
  selectedTime: null,
  appointment: null,
  isReviewing: false,
};

export const useBookingStore = create<BookingStore>()(
  (set: (partial: Partial<BookingStore> | ((state: BookingStore) => Partial<BookingStore>)) => void) => ({
    ...initialState,

    setCurrentStep: (step: number) => set({ currentStep: step }),

    setSelectedService: (service: Service) => set({ selectedService: service }),

    setSelectedProfessional: (professional: Professional) => set({ selectedProfessional: professional }),

    setSelectedDate: (date: string) => set({ selectedDate: date }),

    setSelectedTime: (time: string) => set({ selectedTime: time }),

    setAppointment: (appointment: Appointment) => set({ appointment }),

    setIsReviewing: (isReviewing: boolean) => set({ isReviewing }),

    resetBooking: () => set(initialState),
  })
);