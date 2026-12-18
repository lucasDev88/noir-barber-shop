import { vi, beforeEach, afterEach } from 'vitest';

// Unit test setup - no database, no testcontainers
// Set required environment variables for AuthUseCases
process.env.JWT_SECRET = 'test-jwt-secret-key-that-is-at-least-32-chars-long';
process.env.JWT_REFRESH_SECRET = 'test-jwt-refresh-secret-key-at-least-32-chars';

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.clearAllMocks();
});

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