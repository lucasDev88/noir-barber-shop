import { User, UserRole } from '@domain/entities/user.entity';
import { Service } from '@domain/entities/service.entity';
import { Professional } from '@domain/entities/professional.entity';
import { Appointment, AppointmentStatus } from '@domain/entities/appointment.entity';
import { Availability } from '@domain/entities/availability.entity';
import { Payment, PaymentStatus, PaymentMethod } from '@domain/entities/payment.entity';
import { v4 as uuidv4 } from 'uuid';

// Type for factory options
type FactoryOptions<T> = Partial<T> & { id?: string };

// Generate unique IDs for tests
export function generateId(): string {
  return uuidv4();
}

// User Factory
export function createTestUser(overrides: FactoryOptions<User> = {}): User {
  const id = overrides.id || generateId();
  const email = overrides.email || `user-${id}@test.com`;
  const passwordHash = overrides.passwordHash || 'hashed-password-123';
  const name = overrides.name || `Test User ${id.slice(0, 8)}`;
  const role = overrides.role || UserRole.CLIENT;
  const phone = overrides.phone;
  const createdAt = overrides.createdAt || new Date();
  const updatedAt = overrides.updatedAt || new Date();

  return User.create({
    id,
    email,
    passwordHash,
    name,
    phone,
    role,
    createdAt,
    updatedAt,
  });
}

export const userFactory = {
  client: (overrides: FactoryOptions<User> = {}) =>
    createTestUser({ ...overrides, role: UserRole.CLIENT }),

  professional: (overrides: FactoryOptions<User> = {}) =>
    createTestUser({ ...overrides, role: UserRole.PROFESSIONAL }),

  admin: (overrides: FactoryOptions<User> = {}) =>
    createTestUser({ ...overrides, role: UserRole.ADMIN }),

  withEmail: (email: string, overrides: FactoryOptions<User> = {}) =>
    createTestUser({ ...overrides, email }),

  withPassword: (passwordHash: string, overrides: FactoryOptions<User> = {}) =>
    createTestUser({ ...overrides, passwordHash }),
};

// Service Factory
export function createTestService(overrides: FactoryOptions<Service> = {}): Service {
  const id = overrides.id || generateId();
  const professionalId = overrides.professionalId || generateId();
  const name = overrides.name || `Service ${id.slice(0, 8)}`;
  const description = overrides.description || 'Test service description';
  const durationMinutes = overrides.durationMinutes || 30;
  const price = overrides.price || 50.00;
  const isActive = overrides.isActive ?? true;
  const createdAt = overrides.createdAt || new Date();
  const updatedAt = overrides.updatedAt || new Date();

  return Service.create({
    id,
    professionalId,
    name,
    description,
    durationMinutes,
    price,
    isActive,
    createdAt,
    updatedAt,
  });
}

export const serviceFactory = {
  basic: (professionalId: string, overrides: FactoryOptions<Service> = {}) =>
    createTestService({ ...overrides, professionalId, name: 'Basic Cut', durationMinutes: 30, price: 30.00 }),

  premium: (professionalId: string, overrides: FactoryOptions<Service> = {}) =>
    createTestService({ ...overrides, professionalId, name: 'Premium Cut & Beard', durationMinutes: 60, price: 80.00 }),

  beard: (professionalId: string, overrides: FactoryOptions<Service> = {}) =>
    createTestService({ ...overrides, professionalId, name: 'Beard Trim', durationMinutes: 15, price: 20.00 }),

  withDuration: (durationMinutes: number, overrides: FactoryOptions<Service> = {}) =>
    createTestService({ ...overrides, durationMinutes }),

  withPrice: (price: number, overrides: FactoryOptions<Service> = {}) =>
    createTestService({ ...overrides, price }),

  inactive: (overrides: FactoryOptions<Service> = {}) =>
    createTestService({ ...overrides, isActive: false }),
};

// Professional Factory
export function createTestProfessional(overrides: FactoryOptions<Professional> = {}): Professional {
  const id = overrides.id || generateId();
  const userId = overrides.userId || generateId();
  const bio = overrides.bio || 'Experienced barber with 10+ years';
  const specialties = overrides.specialties || ['Haircut', 'Beard'];
  const isActive = overrides.isActive ?? true;
  const createdAt = overrides.createdAt || new Date();
  const updatedAt = overrides.updatedAt || new Date();

  return Professional.create({
    id,
    userId,
    bio,
    specialties,
    isActive,
    createdAt,
    updatedAt,
  });
}

export const professionalFactory = {
  experienced: (userId: string, overrides: FactoryOptions<Professional> = {}) =>
    createTestProfessional({
      ...overrides,
      userId,
      bio: 'Master barber with 15+ years experience',
      specialties: ['Classic Cut', 'Fade', 'Beard Design', 'Hot Towel Shave'],
    }),

  junior: (userId: string, overrides: FactoryOptions<Professional> = {}) =>
    createTestProfessional({
      ...overrides,
      userId,
      bio: 'Junior barber, 2 years experience',
      specialties: ['Basic Cut', 'Beard Trim'],
    }),

  specialist: (userId: string, specialty: string, overrides: FactoryOptions<Professional> = {}) =>
    createTestProfessional({
      ...overrides,
      userId,
      specialties: [specialty],
    }),

  inactive: (overrides: FactoryOptions<Professional> = {}) =>
    createTestProfessional({ ...overrides, isActive: false }),
};

// Availability Factory
export function createTestAvailability(overrides: FactoryOptions<Availability> = {}): Availability {
  const id = overrides.id || generateId();
  const professionalId = overrides.professionalId || generateId();
  const dayOfWeek = overrides.dayOfWeek ?? 1; // Monday
  const startTime = overrides.startTime || '09:00';
  const endTime = overrides.endTime || '18:00';
  const isActive = overrides.isActive ?? true;
  const createdAt = overrides.createdAt || new Date();
  const updatedAt = overrides.updatedAt || new Date();

  return Availability.create({
    id,
    professionalId,
    dayOfWeek,
    startTime,
    endTime,
    isActive,
    createdAt,
    updatedAt,
  });
}

export const availabilityFactory = {
  morning: (professionalId: string, dayOfWeek: number, overrides: FactoryOptions<Availability> = {}) =>
    createTestAvailability({ ...overrides, professionalId, dayOfWeek, startTime: '08:00', endTime: '12:00' }),

  afternoon: (professionalId: string, dayOfWeek: number, overrides: FactoryOptions<Availability> = {}) =>
    createTestAvailability({ ...overrides, professionalId, dayOfWeek, startTime: '13:00', endTime: '18:00' }),

  fullDay: (professionalId: string, dayOfWeek: number, overrides: FactoryOptions<Availability> = {}) =>
    createTestAvailability({ ...overrides, professionalId, dayOfWeek, startTime: '09:00', endTime: '18:00' }),

  custom: (professionalId: string, dayOfWeek: number, startTime: string, endTime: string, overrides: FactoryOptions<Availability> = {}) =>
    createTestAvailability({ ...overrides, professionalId, dayOfWeek, startTime, endTime }),
};

// Appointment Factory
export function createTestAppointment(overrides: FactoryOptions<Appointment> = {}): Appointment {
  const id = overrides.id || generateId();
  const clientId = overrides.clientId || generateId();
  const professionalId = overrides.professionalId || generateId();
  const serviceId = overrides.serviceId || generateId();
  const scheduledAt = overrides.scheduledAt || new Date(Date.now() + 24 * 60 * 60 * 1000);
  const status = overrides.status || AppointmentStatus.PENDING;
  const notes = overrides.notes;
  const createdAt = overrides.createdAt || new Date();
  const updatedAt = overrides.updatedAt || new Date();

  return Appointment.create({
    id,
    clientId,
    professionalId,
    serviceId,
    scheduledAt,
    status,
    notes,
    createdAt,
    updatedAt,
  });
}

export const appointmentFactory = {
  pending: (clientId: string, professionalId: string, serviceId: string, scheduledAt: Date, overrides: FactoryOptions<Appointment> = {}) =>
    createTestAppointment({ ...overrides, clientId, professionalId, serviceId, scheduledAt, status: AppointmentStatus.PENDING }),

  confirmed: (clientId: string, professionalId: string, serviceId: string, scheduledAt: Date, overrides: FactoryOptions<Appointment> = {}) =>
    createTestAppointment({ ...overrides, clientId, professionalId, serviceId, scheduledAt, status: AppointmentStatus.CONFIRMED }),

  completed: (clientId: string, professionalId: string, serviceId: string, scheduledAt: Date, overrides: FactoryOptions<Appointment> = {}) =>
    createTestAppointment({ ...overrides, clientId, professionalId, serviceId, scheduledAt, status: AppointmentStatus.COMPLETED }),

  cancelled: (clientId: string, professionalId: string, serviceId: string, scheduledAt: Date, overrides: FactoryOptions<Appointment> = {}) =>
    createTestAppointment({ ...overrides, clientId, professionalId, serviceId, scheduledAt, status: AppointmentStatus.CANCELLED }),

  tomorrow: (clientId: string, professionalId: string, serviceId: string, overrides: FactoryOptions<Appointment> = {}) => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);
    return createTestAppointment({ ...overrides, clientId, professionalId, serviceId, scheduledAt: tomorrow });
  },

  nextWeek: (clientId: string, professionalId: string, serviceId: string, overrides: FactoryOptions<Appointment> = {}) => {
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    nextWeek.setHours(14, 0, 0, 0);
    return createTestAppointment({ ...overrides, clientId, professionalId, serviceId, scheduledAt: nextWeek });
  },
};

// Payment Factory
export function createTestPayment(overrides: FactoryOptions<Payment> = {}): Payment {
  const id = overrides.id || generateId();
  const appointmentId = overrides.appointmentId || generateId();
  const amount = overrides.amount || 50.00;
  const status = overrides.status || PaymentStatus.PENDING;
  const method = overrides.method || PaymentMethod.CREDIT_CARD;
  const transactionId = overrides.transactionId || `txn_${generateId()}`;
  const paidAt = overrides.paidAt;
  const createdAt = overrides.createdAt || new Date();
  const updatedAt = overrides.updatedAt || new Date();

  return Payment.create({
    id,
    appointmentId,
    amount,
    status,
    method,
    transactionId,
    paidAt,
    createdAt,
    updatedAt,
  });
}

export const paymentFactory = {
  pending: (appointmentId: string, amount: number, overrides: FactoryOptions<Payment> = {}) =>
    createTestPayment({ ...overrides, appointmentId, amount, status: PaymentStatus.PENDING }),

  completed: (appointmentId: string, amount: number, overrides: FactoryOptions<Payment> = {}) =>
    createTestPayment({
      ...overrides,
      appointmentId,
      amount,
      status: PaymentStatus.COMpleted,
      paidAt: new Date(),
      transactionId: `txn_${generateId()}`,
    }),

  failed: (appointmentId: string, amount: number, overrides: FactoryOptions<Payment> = {}) =>
    createTestPayment({ ...overrides, appointmentId, amount, status: PaymentStatus.FAILED }),

  refunded: (appointmentId: string, amount: number, overrides: FactoryOptions<Payment> = {}) =>
    createTestPayment({
      ...overrides,
      appointmentId,
      amount,
      status: PaymentStatus.REFUNDED,
      paidAt: new Date(Date.now() - 86400000),
    }),

  pix: (appointmentId: string, amount: number, overrides: FactoryOptions<Payment> = {}) =>
    createTestPayment({ ...overrides, appointmentId, amount, method: PaymentMethod.PIX }),

  cash: (appointmentId: string, amount: number, overrides: FactoryOptions<Payment> = {}) =>
    createTestPayment({ ...overrides, appointmentId, amount, method: PaymentMethod.CASH }),
};

// Complete scenario factories
export const scenarioFactory = {
  professionalWithSchedule(professionalId: string) {
    const availabilities = [];
    for (let day = 1; day <= 5; day++) {
      availabilities.push(availabilityFactory.fullDay(professionalId, day));
    }
    return availabilities;
  },
};