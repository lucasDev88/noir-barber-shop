import { vi, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { PrismaClient } from '@prisma/client';

// Global test database setup
let testPrisma: PrismaClient | null = null;

beforeAll(async () => {
  // Set test environment
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-secret';
  process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
  process.env.JWT_EXPIRES_IN = '1h';
  process.env.JWT_REFRESH_EXPIRES_IN = '7d';

  // Setup test database - use require to avoid Vite transformation
  try {
    const dbUtils = await import('../test-utils/test-db');
    const { prisma } = await dbUtils.setupTestDatabase();
    testPrisma = prisma;
    console.log('✅ Test database connected');
  } catch (error) {
    console.error('❌ Failed to setup test database:', error);
    throw error;
  }
}, 120000);

afterAll(async () => {
  try {
    const dbUtils = await import('../test-utils/test-db');
    await dbUtils.teardownTestDatabase();
    console.log('✅ Test database disconnected');
  } catch (error) {
    console.error('❌ Failed to teardown test database:', error);
  }
}, 30000);

beforeEach(async () => {
  if (testPrisma) {
    const dbUtils = await import('../test-utils/test-db');
    await dbUtils.cleanDatabase(testPrisma);
  }
  vi.clearAllMocks();
});

afterEach(() => {
  vi.clearAllMocks();
});

// Export for use in tests
export { testPrisma };

// Mock console methods to reduce noise in tests
const originalConsoleError = console.error;
const originalConsoleWarn = console.warn;

beforeAll(() => {
  console.error = (...args) => {
    if (args[0]?.includes?.('Warning:')) return;
    if (args[0]?.includes?.('punycode')) return;
    originalConsoleError.apply(console, args);
  };
  console.warn = (...args) => {
    if (args[0]?.includes?.('Warning:')) return;
    originalConsoleWarn.apply(console, args);
  };
});

afterAll(() => {
  console.error = originalConsoleError;
  console.warn = originalConsoleWarn;
});

// Extend expect with custom matchers
import { expect } from 'vitest';

expect.extend({
  toBeValidUUID(received: string) {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const pass = uuidRegex.test(received);
    return {
      pass,
      message: () => pass
        ? `expected ${received} not to be a valid UUID`
        : `expected ${received} to be a valid UUID`,
    };
  },

  toBeValidISODate(received: string) {
    const date = new Date(received);
    const pass = !isNaN(date.getTime()) && received === date.toISOString();
    return {
      pass,
      message: () => pass
        ? `expected ${received} not to be a valid ISO date`
        : `expected ${received} to be a valid ISO date`,
    };
  },

  toHaveLength(received: any[], expected: number) {
    const pass = Array.isArray(received) && received.length === expected;
    return {
      pass,
      message: () => pass
        ? `expected array not to have length ${expected}`
        : `expected array to have length ${expected}, got ${received?.length}`,
    };
  },
});

declare global {
  namespace Vi {
    interface Jest {
      toBeValidUUID(): void;
      toBeValidISODate(): void;
      toHaveLength(expected: number): void;
    }
  }
}

// Global test timeout
vi.setConfig({ testTimeout: 30000 });