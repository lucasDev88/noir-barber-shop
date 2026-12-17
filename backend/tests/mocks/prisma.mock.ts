/**
 * Prisma Client Mock for Unit Tests
 *
 * Provides a fully typed mock of PrismaClient with all models used in the application.
 * Use this in unit tests to avoid database dependencies.
 *
 * @example
 * ```typescript
 * import { createPrismaMock } from '@/tests/mocks/prisma.mock';
 *
 * const prismaMock = createPrismaMock();
 *
 * // Configure return values
 * prismaMock.user.findUnique.mockResolvedValue(mockUser);
 * prismaMock.user.create.mockResolvedValue(createdUser);
 * ```
 */

import { vi, Mocked } from 'vitest';
import { PrismaClient, User, Professional, Service, Appointment, Availability, Payment, Prisma } from '@prisma/client';

export type PrismaMock = Mocked<PrismaClient> & {
  $transaction: ReturnType<typeof vi.fn>;
  $queryRaw: ReturnType<typeof vi.fn>;
  $executeRaw: ReturnType<typeof vi.fn>;
};

/**
 * Creates a fully mocked PrismaClient with all models
 */
export function createPrismaMock(): PrismaMock {
  const mock = {
    user: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
      count: vi.fn(),
      aggregate: vi.fn(),
      groupBy: vi.fn(),
    },
    professional: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
      count: vi.fn(),
      aggregate: vi.fn(),
      groupBy: vi.fn(),
    },
    service: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
      count: vi.fn(),
      aggregate: vi.fn(),
      groupBy: vi.fn(),
    },
    appointment: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
      count: vi.fn(),
      aggregate: vi.fn(),
      groupBy: vi.fn(),
    },
    availability: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
      count: vi.fn(),
      aggregate: vi.fn(),
      groupBy: vi.fn(),
    },
    payment: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
      count: vi.fn(),
      aggregate: vi.fn(),
      groupBy: vi.fn(),
    },
    $transaction: vi.fn(async (callback: (tx: PrismaClient) => Promise<any>) => callback(mock as unknown as PrismaClient)),
    $queryRaw: vi.fn(),
    $executeRaw: vi.fn(),
    $connect: vi.fn(),
    $disconnect: vi.fn(),
    $on: vi.fn(),
    $use: vi.fn(),
    $extends: vi.fn(),
  } as unknown as PrismaMock;

  return mock;
}

/**
 * Helper to reset all mocks
 */
export function resetPrismaMock(mock: PrismaMock): void {
  Object.values(mock).forEach((model: any) => {
    if (model && typeof model === 'object') {
      Object.values(model).forEach((method: any) => {
        if (vi.isMockFunction(method)) {
          method.mockReset();
        }
      });
    }
  });
}

/**
 * Pre-configured mock with common successful responses
 */
export function createPrismaMockWithDefaults(): PrismaMock {
  const mock = createPrismaMock();

  // Default successful responses
  mock.user.findUnique.mockResolvedValue(null);
  mock.user.findFirst.mockResolvedValue(null);
  mock.user.findMany.mockResolvedValue([]);
  mock.user.create.mockImplementation((args: any) => Promise.resolve({ id: 'mock-id', ...args.data }));
  mock.user.update.mockImplementation((args: any) => Promise.resolve({ id: args.where.id, ...args.data }));
  mock.user.delete.mockResolvedValue({ id: 'mock-id' });

  mock.professional.findUnique.mockResolvedValue(null);
  mock.professional.findFirst.mockResolvedValue(null);
  mock.professional.findMany.mockResolvedValue([]);
  mock.professional.create.mockImplementation((args: any) => Promise.resolve({ id: 'mock-id', ...args.data }));
  mock.professional.update.mockImplementation((args: any) => Promise.resolve({ id: args.where.id, ...args.data }));
  mock.professional.delete.mockResolvedValue({ id: 'mock-id' });

  mock.service.findUnique.mockResolvedValue(null);
  mock.service.findFirst.mockResolvedValue(null);
  mock.service.findMany.mockResolvedValue([]);
  mock.service.create.mockImplementation((args: any) => Promise.resolve({ id: 'mock-id', ...args.data }));
  mock.service.update.mockImplementation((args: any) => Promise.resolve({ id: args.where.id, ...args.data }));
  mock.service.delete.mockResolvedValue({ id: 'mock-id' });

  mock.appointment.findUnique.mockResolvedValue(null);
  mock.appointment.findFirst.mockResolvedValue(null);
  mock.appointment.findMany.mockResolvedValue([]);
  mock.appointment.create.mockImplementation((args: any) => Promise.resolve({ id: 'mock-id', ...args.data }));
  mock.appointment.update.mockImplementation((args: any) => Promise.resolve({ id: args.where.id, ...args.data }));
  mock.appointment.delete.mockResolvedValue({ id: 'mock-id' });

  mock.availability.findUnique.mockResolvedValue(null);
  mock.availability.findFirst.mockResolvedValue(null);
  mock.availability.findMany.mockResolvedValue([]);
  mock.availability.create.mockImplementation((args: any) => Promise.resolve({ id: 'mock-id', ...args.data }));
  mock.availability.update.mockImplementation((args: any) => Promise.resolve({ id: args.where.id, ...args.data }));
  mock.availability.delete.mockResolvedValue({ id: 'mock-id' });

  mock.payment.findUnique.mockResolvedValue(null);
  mock.payment.findFirst.mockResolvedValue(null);
  mock.payment.findMany.mockResolvedValue([]);
  mock.payment.create.mockImplementation((args: any) => Promise.resolve({ id: 'mock-id', ...args.data }));
  mock.payment.update.mockImplementation((args: any) => Promise.resolve({ id: args.where.id, ...args.data }));
  mock.payment.delete.mockResolvedValue({ id: 'mock-id' });

  return mock;
}

/**
 * Type helper for Prisma model delegates
 */
export type ModelDelegate<T extends keyof PrismaClient> = PrismaClient[T];

/**
 * Creates a mock for a specific model
 */
export function createModelMock<T extends keyof PrismaClient>(
  modelName: T
): Mocked<ModelDelegate<T>> {
  const mock = createPrismaMock();
  return mock[modelName] as Mocked<ModelDelegate<T>>;
}