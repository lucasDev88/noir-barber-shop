/**
 * Repository Mocks for Unit Tests
 *
 * Provides mock implementations of all repository interfaces.
 * These mocks are Inversify-friendly and can be bound to the DI container
 * for testing use cases in isolation.
 *
 * @example
 * ```typescript
 * import { createRepositoryMocks } from '@/tests/mocks/repositories.mock';
 * import { TYPES } from '@/shared/container/types';
 *
 * const mocks = createRepositoryMocks();
 * container.rebind(TYPES.UserRepository).toConstantValue(mocks.userRepository);
 * ```
 */

import { vi, Mocked } from 'vitest';
import {
  IUserRepository,
  IProfessionalRepository,
  IServiceRepository,
  IAppointmentRepository,
  IAvailabilityRepository,
  IPaymentRepository,
} from '@/domain/repositories';
import {
  User,
  Professional,
  Service,
  Appointment,
  Availability,
  Payment,
} from '@/domain/entities';
import { AppointmentStatus, PaymentStatus } from '@prisma/client';

// ============================================
// Type Definitions
// ============================================

export interface UserRepositoryMock extends Mocked<IUserRepository> {
  findByEmail: ReturnType<typeof vi.fn>;
  findById: ReturnType<typeof vi.fn>;
  findAll: ReturnType<typeof vi.fn>;
  create: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
  existsByEmail: ReturnType<typeof vi.fn>;
}

export interface ProfessionalRepositoryMock extends Mocked<IProfessionalRepository> {
  findById: ReturnType<typeof vi.fn>;
  findByUserId: ReturnType<typeof vi.fn>;
  findAll: ReturnType<typeof vi.fn>;
  findWithServices: ReturnType<typeof vi.fn>;
  findWithAvailabilities: ReturnType<typeof vi.fn>;
  create: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
  addAvailability: ReturnType<typeof vi.fn>;
  removeAvailability: ReturnType<typeof vi.fn>;
  findAvailableByDate: ReturnType<typeof vi.fn>;
  existsByUserId: ReturnType<typeof vi.fn>;
}

export interface ServiceRepositoryMock extends Mocked<IServiceRepository> {
  findById: ReturnType<typeof vi.fn>;
  findAll: ReturnType<typeof vi.fn>;
  findPopular: ReturnType<typeof vi.fn>;
  create: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
  existsByName: ReturnType<typeof vi.fn>;
}

export interface AppointmentRepositoryMock extends Mocked<IAppointmentRepository> {
  findById: ReturnType<typeof vi.fn>;
  findAll: ReturnType<typeof vi.fn>;
  findByClientId: ReturnType<typeof vi.fn>;
  findByProfessionalId: ReturnType<typeof vi.fn>;
  findByDateRange: ReturnType<typeof vi.fn>;
  findByStatus: ReturnType<typeof vi.fn>;
  create: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
  findConflicting: ReturnType<typeof vi.fn>;
  getAvailableSlots: ReturnType<typeof vi.fn>;
  countByProfessionalAndDate: ReturnType<typeof vi.fn>;
}

export interface AvailabilityRepositoryMock extends Mocked<IAvailabilityRepository> {
  findById: ReturnType<typeof vi.fn>;
  findByProfessionalId: ReturnType<typeof vi.fn>;
  findByProfessionalIdAndDayOfWeek: ReturnType<typeof vi.fn>;
  create: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
  deleteByProfessionalId: ReturnType<typeof vi.fn>;
}

export interface PaymentRepositoryMock extends Mocked<IPaymentRepository> {
  findById: ReturnType<typeof vi.fn>;
  findByAppointmentId: ReturnType<typeof vi.fn>;
  findByUserId: ReturnType<typeof vi.fn>;
  findByStatus: ReturnType<typeof vi.fn>;
  findAll: ReturnType<typeof vi.fn>;
  create: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
  updateStatus: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
  existsByAppointmentId: ReturnType<typeof vi.fn>;
}

export interface AllRepositoryMocks {
  userRepository: UserRepositoryMock;
  professionalRepository: ProfessionalRepositoryMock;
  serviceRepository: ServiceRepositoryMock;
  appointmentRepository: AppointmentRepositoryMock;
  availabilityRepository: AvailabilityRepositoryMock;
  paymentRepository: PaymentRepositoryMock;
}

// ============================================
// Factory Functions
// ============================================

/**
 * Creates a mock for UserRepository
 */
function createUserRepositoryMock(): UserRepositoryMock {
  return {
    findByEmail: vi.fn(),
    findById: vi.fn(),
    findAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    existsByEmail: vi.fn(),
  } as UserRepositoryMock;
}

/**
 * Creates a mock for ProfessionalRepository
 */
function createProfessionalRepositoryMock(): ProfessionalRepositoryMock {
  return {
    findById: vi.fn(),
    findByUserId: vi.fn(),
    findAll: vi.fn(),
    findWithServices: vi.fn(),
    findWithAvailabilities: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    addAvailability: vi.fn(),
    removeAvailability: vi.fn(),
    findAvailableByDate: vi.fn(),
    existsByUserId: vi.fn(),
  } as ProfessionalRepositoryMock;
}

/**
 * Creates a mock for ServiceRepository
 */
function createServiceRepositoryMock(): ServiceRepositoryMock {
  return {
    findById: vi.fn(),
    findAll: vi.fn(),
    findPopular: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    existsByName: vi.fn(),
  } as ServiceRepositoryMock;
}

/**
 * Creates a mock for AppointmentRepository
 */
function createAppointmentRepositoryMock(): AppointmentRepositoryMock {
  return {
    findById: vi.fn(),
    findAll: vi.fn(),
    findByClientId: vi.fn(),
    findByProfessionalId: vi.fn(),
    findByDateRange: vi.fn(),
    findByStatus: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    findConflicting: vi.fn(),
    getAvailableSlots: vi.fn(),
    countByProfessionalAndDate: vi.fn(),
  } as AppointmentRepositoryMock;
}

/**
 * Creates a mock for AvailabilityRepository
 */
function createAvailabilityRepositoryMock(): AvailabilityRepositoryMock {
  return {
    findById: vi.fn(),
    findByProfessionalId: vi.fn(),
    findByProfessionalIdAndDayOfWeek: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    deleteByProfessionalId: vi.fn(),
  } as AvailabilityRepositoryMock;
}

/**
 * Creates a mock for PaymentRepository
 */
function createPaymentRepositoryMock(): PaymentRepositoryMock {
  return {
    findById: vi.fn(),
    findByAppointmentId: vi.fn(),
    findByUserId: vi.fn(),
    findByStatus: vi.fn(),
    findAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateStatus: vi.fn(),
    delete: vi.fn(),
    existsByAppointmentId: vi.fn(),
  } as PaymentRepositoryMock;
}

/**
 * Creates all repository mocks at once
 */
export function createRepositoryMocks(): AllRepositoryMocks {
  return {
    userRepository: createUserRepositoryMock(),
    professionalRepository: createProfessionalRepositoryMock(),
    serviceRepository: createServiceRepositoryMock(),
    appointmentRepository: createAppointmentRepositoryMock(),
    availabilityRepository: createAvailabilityRepositoryMock(),
    paymentRepository: createPaymentRepositoryMock(),
  };
}

/**
 * Creates all repository mocks with default successful responses
 */
export function createRepositoryMocksWithDefaults(): AllRepositoryMocks {
  const mocks = createRepositoryMocks();

  // User defaults
  mocks.userRepository.findByEmail.mockResolvedValue(null);
  mocks.userRepository.findById.mockResolvedValue(null);
  mocks.userRepository.findAll.mockResolvedValue([]);
  mocks.userRepository.create.mockImplementation((user: User) => Promise.resolve(user));
  mocks.userRepository.update.mockImplementation((user: User) => Promise.resolve(user));
  mocks.userRepository.delete.mockResolvedValue(undefined);
  mocks.userRepository.existsByEmail.mockResolvedValue(false);

  // Professional defaults
  mocks.professionalRepository.findById.mockResolvedValue(null);
  mocks.professionalRepository.findByUserId.mockResolvedValue(null);
  mocks.professionalRepository.findAll.mockResolvedValue([]);
  mocks.professionalRepository.findWithServices.mockResolvedValue(null);
  mocks.professionalRepository.findWithAvailabilities.mockResolvedValue(null);
  mocks.professionalRepository.create.mockImplementation((prof: Professional) => Promise.resolve(prof));
  mocks.professionalRepository.update.mockImplementation((prof: Professional) => Promise.resolve(prof));
  mocks.professionalRepository.delete.mockResolvedValue(undefined);
  mocks.professionalRepository.addAvailability.mockResolvedValue(undefined);
  mocks.professionalRepository.removeAvailability.mockResolvedValue(undefined);
  mocks.professionalRepository.findAvailableByDate.mockResolvedValue([]);
  mocks.professionalRepository.existsByUserId.mockResolvedValue(false);

  // Service defaults
  mocks.serviceRepository.findById.mockResolvedValue(null);
  mocks.serviceRepository.findAll.mockResolvedValue([]);
  mocks.serviceRepository.findPopular.mockResolvedValue([]);
  mocks.serviceRepository.create.mockImplementation((service: Service) => Promise.resolve(service));
  mocks.serviceRepository.update.mockImplementation((service: Service) => Promise.resolve(service));
  mocks.serviceRepository.delete.mockResolvedValue(undefined);
  mocks.serviceRepository.existsByName.mockResolvedValue(false);

  // Appointment defaults
  mocks.appointmentRepository.findById.mockResolvedValue(null);
  mocks.appointmentRepository.findAll.mockResolvedValue([]);
  mocks.appointmentRepository.findByClientId.mockResolvedValue([]);
  mocks.appointmentRepository.findByProfessionalId.mockResolvedValue([]);
  mocks.appointmentRepository.findByDateRange.mockResolvedValue([]);
  mocks.appointmentRepository.findByStatus.mockResolvedValue([]);
  mocks.appointmentRepository.create.mockImplementation((appt: Appointment) => Promise.resolve(appt));
  mocks.appointmentRepository.update.mockImplementation((appt: Appointment) => Promise.resolve(appt));
  mocks.appointmentRepository.delete.mockResolvedValue(undefined);
  mocks.appointmentRepository.findConflicting.mockResolvedValue([]);
  mocks.appointmentRepository.getAvailableSlots.mockResolvedValue([]);
  mocks.appointmentRepository.countByProfessionalAndDate.mockResolvedValue(0);

  // Availability defaults
  mocks.availabilityRepository.findById.mockResolvedValue(null);
  mocks.availabilityRepository.findByProfessionalId.mockResolvedValue([]);
  mocks.availabilityRepository.findByProfessionalIdAndDayOfWeek.mockResolvedValue(null);
  mocks.availabilityRepository.create.mockImplementation((avail: Availability) => Promise.resolve(avail));
  mocks.availabilityRepository.update.mockImplementation((avail: Availability) => Promise.resolve(avail));
  mocks.availabilityRepository.delete.mockResolvedValue(undefined);
  mocks.availabilityRepository.deleteByProfessionalId.mockResolvedValue(undefined);

  // Payment defaults
  mocks.paymentRepository.findById.mockResolvedValue(null);
  mocks.paymentRepository.findByAppointmentId.mockResolvedValue(null);
  mocks.paymentRepository.findByUserId.mockResolvedValue([]);
  mocks.paymentRepository.findByStatus.mockResolvedValue([]);
  mocks.paymentRepository.findAll.mockResolvedValue([]);
  mocks.paymentRepository.create.mockImplementation((payment: Payment) => Promise.resolve(payment));
  mocks.paymentRepository.update.mockImplementation((payment: Payment) => Promise.resolve(payment));
  mocks.paymentRepository.updateStatus.mockImplementation((id: string, status: PaymentStatus) => Promise.resolve({ id, status } as Payment));
  mocks.paymentRepository.delete.mockResolvedValue(undefined);
  mocks.paymentRepository.existsByAppointmentId.mockResolvedValue(false);

  return mocks;
}

/**
 * Resets all repository mocks
 */
export function resetRepositoryMocks(mocks: AllRepositoryMocks): void {
  Object.values(mocks).forEach((repo) => {
    Object.values(repo).forEach((method) => {
      if (vi.isMockFunction(method)) {
        method.mockReset();
      }
    });
  });
}

/**
 * Binds all repository mocks to an Inversify container
 * Useful for integration testing of use cases
 */
export function bindRepositoryMocksToContainer(
  container: any, // Inversify Container
  TYPES: any, // Container types
  mocks?: AllRepositoryMocks
): AllRepositoryMocks {
  const repositoryMocks = mocks || createRepositoryMocksWithDefaults();

  container.rebind(TYPES.UserRepository).toConstantValue(repositoryMocks.userRepository);
  container.rebind(TYPES.ProfessionalRepository).toConstantValue(repositoryMocks.professionalRepository);
  container.rebind(TYPES.ServiceRepository).toConstantValue(repositoryMocks.serviceRepository);
  container.rebind(TYPES.AppointmentRepository).toConstantValue(repositoryMocks.appointmentRepository);
  container.rebind(TYPES.AvailabilityRepository).toConstantValue(repositoryMocks.availabilityRepository);
  container.rebind(TYPES.PaymentRepository).toConstantValue(repositoryMocks.paymentRepository);

  return repositoryMocks;
}