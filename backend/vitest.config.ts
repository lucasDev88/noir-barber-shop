import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  // Externalize testcontainers to avoid Vite transformation issues
  optimizeDeps: {
    exclude: ['@testcontainers/postgresql', 'testcontainers'],
  },
  test: {
    globals: true,
    environment: 'node',
    exclude: ['node_modules', 'dist', 'tests/fixtures', 'tests/mocks'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      exclude: [
        'node_modules/',
        'tests/',
        'dist/',
        'prisma/',
        '**/*.d.ts',
        '**/*.config.*',
        '**/index.ts',
        '**/main.ts',
        'scripts/',
      ],
      thresholds: {
        // Current: Unit tests cover entities (100%) + use-cases (100%)
        // Not yet covered: controllers, middleware, routes, repositories, infrastructure
        // Target will be raised as more tests are added (controllers, repositories, etc.)
        statements: 38,
        branches: 75,
        functions: 38,
        lines: 38,
      },
    },
    mockReset: true,
    clearMocks: true,
    restoreMocks: true,
    testTimeout: 30000,
    hookTimeout: 30000,
    pool: 'threads',
    poolOptions: {
      threads: {
        singleThread: false,
        maxThreads: 4,
        minThreads: 1,
      },
    },
    sequence: {
      shuffle: true,
    },
    // Define project-specific configs
    projects: [
      {
        name: 'unit',
        test: {
          include: ['**/unit/**/*.test.ts'],
          setupFiles: ['./tests/setup.unit.ts'],
          environment: 'node',
        },
      },
      {
        name: 'integration',
        test: {
          include: ['tests/integration/**/*.test.ts'],
          setupFiles: ['./tests/setup.integration.ts'],
          environment: 'node',
        },
      },
      {
        name: 'e2e',
        test: {
          include: ['tests/e2e/**/*.test.ts'],
          setupFiles: ['./tests/setup.integration.ts'],
          environment: 'node',
        },
      },
    ],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@domain': path.resolve(__dirname, './src/domain'),
      '@application': path.resolve(__dirname, './src/application'),
      '@infrastructure': path.resolve(__dirname, './src/infrastructure'),
      '@presentation': path.resolve(__dirname, './src/presentation'),
    },
  },
});