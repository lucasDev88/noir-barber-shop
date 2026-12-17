# Noir Barber Shop - Testing Guide

Comprehensive testing documentation for the Noir Barber Shop Backend API.

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Test Pyramid](#test-pyramid)
3. [Project Structure](#project-structure)
4. [Running Tests](#running-tests)
5. [Writing Unit Tests](#writing-unit-tests)
6. [Writing Integration Tests](#writing-integration-tests)
7. [Writing E2E Tests](#writing-e2e-tests)
8. [Test Utilities](#test-utilities)
9. [Factories & Fixtures](#factories--fixtures)
10. [Mocks](#mocks)
11. [Testcontainers & Docker](#testcontainers--docker)
12. [CI/CD Pipeline](#cicd-pipeline)
13. [Coverage Thresholds](#coverage-thresholds)
14. [Troubleshooting](#troubleshooting)
15. [Conventions & Best Practices](#conventions--best-practices)

---

## 🎯 Overview

This project uses **Vitest** as the test runner with **Supertest** for HTTP integration testing. The test suite is organized in three layers following the testing pyramid:

| Layer | Purpose | Speed | Isolation |
|-------|---------|-------|-----------|
| **Unit** | Test individual functions/classes in isolation | ⚡ Fast (~13s) | Complete (mocks) |
| **Integration** | Test controllers + routes with real DB | 🐢 Medium | Testcontainers PostgreSQL |
| **E2E** | Test complete user flows | 🐢 Slow | Testcontainers PostgreSQL |

---

## 🏗️ Test Pyramid

```
        ┌─────────────┐
        │   E2E       │  ~120 tests - Full user journeys
        │  (3 files)  │  Requires Docker
        ├─────────────┤
        │ Integration │  126 tests - Controllers + Routes
        │  (5 files)  │  Requires Docker
        ├─────────────┤
        │   Unit      │  255 tests - Entities + Use Cases
        │ (11 files)  │  No Docker needed ✅
        └─────────────┘
```

**Current Stats:**
- **Unit Tests**: 255 passing (162 entities + 93 use-cases)
- **Integration Tests**: 126 created (skipped without Docker)
- **E2E Tests**: ~120 created (skipped without Docker)
- **Total**: ~501 tests

---

## 📁 Project Structure

```
tests/
├── README.md                    # This file
├── setup.unit.ts                # Global unit test config
├── setup.integration.ts         # Global integration/E2E config
├── utils/
│   ├── test-app.ts              # Express app factory for testing
│   ├── auth-helpers.ts          # JWT token helpers
│   ├── factories.ts             # Entity factories
│   └── supertest-helpers.ts     # Supertest wrappers
├── unit/
│   ├── entities/                # Domain entity tests
│   │   ├── user.entity.test.ts
│   │   ├── service.entity.test.ts
│   │   ├── professional.entity.test.ts
│   │   ├── appointment.entity.test.ts
│   │   ├── availability.entity.test.ts
│   │   └── payment.entity.test.ts
│   └── use-cases/               # Use case tests
│       ├── auth.use-cases.test.ts
│       ├── service.use-cases.test.ts
│       ├── professional.use-cases.test.ts
│       ├── appointment.use-cases.test.ts
│       └── payment.use-cases.test.ts
├── integration/                 # Controller + Route tests
│   ├── auth.integration.test.ts
│   ├── services.integration.test.ts
│   ├── professionals.integration.test.ts
│   ├── appointments.integration.test.ts
│   └── payments.integration.test.ts
├── e2e/                         # Full flow tests
│   ├── user-flow.test.ts
│   ├── booking-flow.test.ts
│   └── payment-flow.test.ts
├── fixtures/                    # Static test data (JSON)
│   ├── users.json
│   ├── services.json
│   └── appointments.json
└── mocks/                       # Reusable mocks
    ├── prisma.mock.ts
    ├── repositories.mock.ts
    └── external-services.mock.ts
```

---

## 🚀 Running Tests

### Quick Commands

```bash
# Run all tests (unit + integration + e2e)
npm test

# Run only unit tests (fast, no Docker)
npm run test:unit

# Run only integration tests (requires Docker)
npm run test:integration

# Run only E2E tests (requires Docker)
npm run test:e2e

# Run with coverage report
npm run test:coverage

# Watch mode (unit tests only)
npm run test:watch

# Run specific test file
npm run test:unit -- tests/unit/use-cases/service.use-cases.test.ts
```

### Development Workflow

```bash
# Start dev server (runs unit tests first!)
npm run dev

# Start dev server WITHOUT tests (emergency only)
npm run dev:skip-tests
```

> **Important**: `npm run dev` executes all unit tests first. If any fail, the server won't start. This ensures you never run with broken code.

### Environment Variables

Tests use `.env.test` (auto-loaded) with:
```env
NODE_ENV=test
JWT_SECRET=test-secret-key-for-testing-only
JWT_REFRESH_SECRET=test-refresh-secret-key-for-testing-only
DATABASE_URL=postgresql://test:test@localhost:5432/noir_test
```

---

## 🧪 Writing Unit Tests

### Entities

Test domain entities in complete isolation. No dependencies, no mocks needed.

```typescript
// tests/unit/entities/user.entity.test.ts
import { describe, it, expect } from 'vitest';
import { User } from '@/domain/entities/user.entity';
import { UserRole } from '@prisma/client';

describe('User Entity', () => {
  describe('create', () => {
    it('should create a user with valid data', () => {
      const user = User.create({
        email: 'test@example.com',
        name: 'Test User',
        passwordHash: 'hashed-password',
        role: UserRole.CLIENT,
      });

      expect(user.email).toBe('test@example.com');
      expect(user.name).toBe('Test User');
      expect(user.role).toBe(UserRole.CLIENT);
      expect(user.id).toBeDefined();
      expect(user.createdAt).toBeInstanceOf(Date);
    });

    it('should throw on invalid email', () => {
      expect(() =>
        User.create({
          email: 'invalid-email',
          name: 'Test',
          passwordHash: 'hash',
          role: UserRole.CLIENT,
        })
      ).toThrow('Invalid email format');
    });
  });

  describe('toPublic', () => {
    it('should exclude password hash', () => {
      const user = User.create({ /* ... */ });
      const publicUser = user.toPublic();

      expect(publicUser).not.toHaveProperty('passwordHash');
      expect(publicUser).toHaveProperty('email');
    });
  });
});
```

**Key Patterns:**
- Use `describe` for grouping by method
- Test both success and failure cases
- Use `expect(...).toThrow()` for validation errors
- Test edge cases (empty strings, boundary values)

### Use Cases

Test application use cases with **repository mocks**. This isolates business logic from infrastructure.

```typescript
// tests/unit/use-cases/service.use-cases.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ServiceUseCases } from '@/application/use-cases/service.use-cases';
import { createRepositoryMocksWithDefaults } from '@/tests/mocks/repositories.mock';
import { Service } from '@/domain/entities/service.entity';
import { TYPES } from '@/shared/container/types';
import { container } from '@/shared/container';

describe('ServiceUseCases', () => {
  let useCases: ServiceUseCases;
  let mocks: ReturnType<typeof createRepositoryMocksWithDefaults>;

  beforeEach(() => {
    mocks = createRepositoryMocksWithDefaults();
    container.rebind(TYPES.ServiceRepository).toConstantValue(mocks.serviceRepository);
    useCases = new ServiceUseCases();
  });

  describe('createService', () => {
    it('should create a service successfully', async () => {
      const dto = {
        name: 'Corte de Cabelo',
        price: 50,
        durationMinutes: 30,
      };

      const result = await useCases.createService(dto);

      expect(result.name).toBe(dto.name);
      expect(result.price).toBe(dto.price);
      expect(mocks.serviceRepository.create).toHaveBeenCalledOnce();
    });

    it('should throw if service name already exists', async () => {
      mocks.serviceRepository.existsByName.mockResolvedValueOnce(true);

      await expect(useCases.createService({ name: 'Existing', price: 50, durationMinutes: 30 }))
        .rejects.toThrow('Service already exists');
    });
  });
});
```

**Key Patterns:**
- Use `createRepositoryMocksWithDefaults()` for pre-configured mocks
- Rebind in `beforeEach` to ensure test isolation
- Test both happy path and error cases
- Verify mock interactions with `toHaveBeenCalledOnce()`, `toHaveBeenCalledWith()`

---

## 🔗 Writing Integration Tests

Integration tests verify **controllers + routes** with a **real database** (Testcontainers PostgreSQL).

### Structure

```typescript
// tests/integration/services.integration.test.ts
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { createTestApp } from '@/tests/utils/test-app';
import { getTestPrismaClient, cleanDatabase } from '@/test-utils/test-db';
import { createAuthTokens } from '@/tests/utils/auth-helpers';

describe('Services Integration', () => {
  let app: Express;
  let prisma: PrismaClient;
  let adminToken: string;
  let clientToken: string;

  beforeAll(async () => {
    prisma = await getTestPrismaClient();
    app = await createTestApp(prisma);

    // Create test users and get tokens
    const admin = await createTestUser(prisma, { role: 'ADMIN' });
    const client = await createTestUser(prisma, { role: 'CLIENT' });
    adminToken = createAuthTokens(admin).accessToken;
    clientToken = createAuthTokens(client).accessToken;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    await cleanDatabase(prisma);
  });

  describe('GET /api/services', () => {
    it('should return empty list initially', async () => {
      const res = await request(app)
        .get('/api/services')
        .expect(200);

      expect(res.body.data).toEqual([]);
    });

    it('should return paginated services', async () => {
      // Create test data
      await createTestServices(prisma, 5);

      const res = await request(app)
        .get('/api/services?page=1&limit=2')
        .expect(200);

      expect(res.body.data).toHaveLength(2);
      expect(res.body.meta.total).toBe(5);
    });
  });

  describe('POST /api/services', () => {
    it('should create service as admin', async () => {
      const res = await request(app)
        .post('/api/services')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Novo Corte', price: 60, durationMinutes: 40 })
        .expect(201);

      expect(res.body.data.name).toBe('Novo Corte');
    });

    it('should return 401 without auth', async () => {
      await request(app)
        .post('/api/services')
        .send({ name: 'Test', price: 50, durationMinutes: 30 })
        .expect(401);
    });

    it('should return 403 for non-admin', async () => {
      await request(app)
        .post('/api/services')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({ name: 'Test', price: 50, durationMinutes: 30 })
        .expect(403);
    });
  });
});
```

### Test Database Helpers

```typescript
// test-utils/test-db.ts
import { getTestPrismaClient, cleanDatabase, createTestUser, createTestServices } from '@/test-utils/test-db';

// Get Prisma client connected to Testcontainers DB
const prisma = await getTestPrismaClient();

// Clean all tables between tests
await cleanDatabase(prisma);

// Factory helpers
const user = await createTestUser(prisma, { role: 'ADMIN' });
const services = await createTestServices(prisma, 3);
const professional = await createTestProfessional(prisma, userId);
const appointment = await createTestAppointment(prisma, { clientId, professionalId, serviceId });
```

---

## 🎭 Writing E2E Tests

E2E tests verify **complete user journeys** across multiple endpoints.

### User Flow Example

```typescript
// tests/e2e/user-flow.test.ts
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { createTestApp } from '@/tests/utils/test-app';
import { getTestPrismaClient, cleanDatabase } from '@/test-utils/test-db';

describe('User Flow E2E', () => {
  let app: Express;
  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = await getTestPrismaClient();
    app = await createTestApp(prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    await cleanDatabase(prisma);
  });

  it('should complete full registration → login → profile → change password flow', async () => {
    // 1. Register
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'newuser@test.com',
        name: 'New User',
        password: 'Password@123',
      })
      .expect(201);

    expect(registerRes.body.data.user.email).toBe('newuser@test.com');
    const { accessToken, refreshToken } = registerRes.body.data.tokens;

    // 2. Access protected route
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(meRes.body.data.email).toBe('newuser@test.com');

    // 3. Change password
    await request(app)
      .put('/api/auth/change-password')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        currentPassword: 'Password@123',
        newPassword: 'NewPassword@456',
      })
      .expect(204);

    // 4. Login with new password
    await request(app)
      .post('/api/auth/login')
      .send({
        email: 'newuser@test.com',
        password: 'NewPassword@456',
      })
      .expect(200);
  });

  it('should handle refresh token rotation', async () => {
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({ email: 'refresh@test.com', name: 'Test', password: 'Pass@123' })
      .expect(201);

    const { refreshToken } = registerRes.body.data.tokens;

    // First refresh
    const refresh1 = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken })
      .expect(200);

    // Second refresh with NEW token (rotation)
    const refresh2 = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: refresh1.body.data.tokens.refreshToken })
      .expect(200);

    // Old refresh token should be invalid
    await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken })
      .expect(401);
  });
});
```

### Booking Flow Example

```typescript
// tests/e2e/booking-flow.test.ts
describe('Booking Flow E2E', () => {
  it('should complete professional → service → availability → booking flow', async () => {
    // Setup: Admin creates professional + service
    const adminToken = await createAdminAndLogin(app, prisma);

    const professional = await request(app)
      .post('/api/professionals')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ userId: professionalUserId, specialties: ['Corte', 'Barba'] })
      .expect(201);

    const service = await request(app)
      .post('/api/services')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Corte', price: 50, durationMinutes: 30 })
      .expect(201);

    // Add availability
    await request(app)
      .post(`/api/professionals/${professional.body.data.id}/availabilities`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ dayOfWeek: 1, startTime: '09:00', endTime: '18:00' })
      .expect(201);

    // Client books appointment
    const clientToken = await createClientAndLogin(app, prisma);

    const booking = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        professionalId: professional.body.data.id,
        serviceId: service.body.data.id,
        date: '2024-12-16',
        startTime: '10:00',
      })
      .expect(201);

    // Professional confirms
    await request(app)
      .patch(`/api/appointments/${booking.body.data.id}/status`)
      .set('Authorization', `Bearer ${professionalToken}`)
      .send({ status: 'CONFIRMED' })
      .expect(200);
  });
});
```

---

## 🛠️ Test Utilities

### `test-app.ts` - Express App Factory

Creates a test Express app with all routes, middleware, and DI container configured.

```typescript
import { createTestApp } from '@/tests/utils/test-app';
import { getTestPrismaClient } from '@/test-utils/test-db';

const prisma = await getTestPrismaClient();
const app = await createTestApp(prisma);

// Use with Supertest
const res = await request(app).get('/api/services');
```

**Features:**
- All controllers and routes registered
- Authentication middleware active
- Error handling middleware active
- Raw body capture for webhooks
- DI container with test repositories

### `auth-helpers.ts` - JWT Helpers

```typescript
import { createAuthTokens, decodeToken, createExpiredToken } from '@/tests/utils/auth-helpers';

// Create valid tokens for a user
const { accessToken, refreshToken } = createAuthTokens(user);

// Decode token (no verification)
const payload = decodeToken(accessToken);

// Create expired token for testing
const expiredToken = createExpiredToken(user);
```

### `supertest-helpers.ts` - Request Wrappers

```typescript
import { authenticatedRequest, adminRequest, clientRequest } from '@/tests/utils/supertest-helpers';

// Automatically adds Authorization header
await authenticatedRequest(app, accessToken).get('/api/appointments');
await adminRequest(app, adminToken).post('/api/services').send({...});
await clientRequest(app, clientToken).post('/api/appointments').send({...});
```

---

## 🏭 Factories & Fixtures

### Factories (`factories.ts`)

Programmatic test data generation with sensible defaults.

```typescript
import { createUserFactory, createServiceFactory, createAppointmentFactory } from '@/tests/utils/factories';

// Create with defaults
const user = createUserFactory(); // Random email, CLIENT role
const service = createServiceFactory(); // Random name, $50, 30min

// Override specific fields
const admin = createUserFactory({ role: 'ADMIN', email: 'admin@test.com' });
const longService = createServiceFactory({ durationMinutes: 60, price: 100 });

// Create many
const users = createUserFactory.buildList(5, { role: 'CLIENT' });
```

**Available Factories:**
- `createUserFactory(overrides?)`
- `createProfessionalFactory(overrides?)`
- `createServiceFactory(overrides?)`
- `createAvailabilityFactory(overrides?)`
- `createAppointmentFactory(overrides?)`
- `createPaymentFactory(overrides?)`

### Fixtures (`fixtures/*.json`)

Static test data for consistent, repeatable tests.

```typescript
import usersFixture from '@/tests/fixtures/users.json';
import servicesFixture from '@/tests/fixtures/services.json';
import appointmentsFixture from '@/tests/fixtures/appointments.json';

// Use in tests
const adminUser = usersFixture.admin;
const haircutService = servicesFixture.haircut;
const confirmedAppointment = appointmentsFixture.confirmed;
```

**Fixture Files:**
| File | Contents |
|------|----------|
| `users.json` | admin, professional, client, client2, unverified |
| `services.json` | haircut, beard, combo, mustache, eyebrow, inactive_service |
| `appointments.json` | scheduled, confirmed, completed, cancelled, no_show, future_scheduled |

---

## 🎭 Mocks

### Prisma Mock (`prisma.mock.ts`)

```typescript
import { createPrismaMock, createPrismaMockWithDefaults } from '@/tests/mocks/prisma.mock';

// Full control
const mock = createPrismaMock();
mock.user.findUnique.mockResolvedValue(user);

// With defaults
const mock = createPrismaMockWithDefaults();
```

### Repository Mocks (`repositories.mock.ts`)

```typescript
import { createRepositoryMocks, createRepositoryMocksWithDefaults, bindRepositoryMocksToContainer } from '@/tests/mocks/repositories.mock';
import { TYPES } from '@/shared/container/types';
import { container } from '@/shared/container';

// For unit tests
const mocks = createRepositoryMocksWithDefaults();
container.rebind(TYPES.UserRepository).toConstantValue(mocks.userRepository);

// For integration tests (bind all at once)
bindRepositoryMocksToContainer(container, TYPES, mocks);
```

### External Services (`external-services.mock.ts`)

```typescript
import { createExternalServiceMocksWithDefaults } from '@/tests/mocks/external-services.mock';

const mocks = createExternalServiceMocksWithDefaults();

// Stripe
mocks.stripe.paymentIntents.create.mockResolvedValue({ id: 'pi_123', status: 'succeeded' });
mocks.stripe.webhooks.constructEvent.mockReturnValue(stripeEvent);

// Mercado Pago
mocks.mercadoPago.payment.create.mockResolvedValue({ id: 'mp_123', status: 'approved' });

// Email
mocks.email.sendTemplate.mockResolvedValue({ messageId: 'msg_123' });
```

---

## 🐳 Testcontainers & Docker

Integration and E2E tests use **Testcontainers** to spin up a real PostgreSQL 16 database.

### Requirements

- **Docker Desktop** running (or Docker Engine on Linux)
- No additional setup needed - Testcontainers handles everything

### How It Works

```typescript
// test-utils/test-db.ts (simplified)
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { PrismaClient } from '@prisma/client';

let container: PostgreSqlContainer;
let prisma: PrismaClient;

export async function getTestPrismaClient(): Promise<PrismaClient> {
  container = await new PostgreSqlContainer('postgres:16-alpine')
    .withDatabase('noir_test')
    .withUsername('test')
    .withPassword('test')
    .start();

  const databaseUrl = container.getConnectionUri();

  prisma = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
  await prisma.$connect();
  await prisma.$executeRaw`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`;
  await prisma.$executeRaw`CREATE SCHEMA IF NOT EXISTS public`;

  // Run migrations
  await execSync('npx prisma migrate deploy', { env: { ...process.env, DATABASE_URL: databaseUrl } });

  return prisma;
}
```

### Local Development

```bash
# Start Docker Desktop first!

# Run integration tests
npm run test:integration

# Run E2E tests
npm run test:e2e
```

> **Note**: Without Docker, integration/E2E tests are skipped with message:
> `"Could not find a working container runtime strategy"`

### CI/CD (GitHub Actions)

Docker is automatically available in GitHub Actions. The pipeline:
1. Starts PostgreSQL service
2. Runs unit tests
3. Runs integration tests
4. Runs E2E tests
5. Checks coverage thresholds

---

## ⚙️ CI/CD Pipeline

**File**: `.github/workflows/ci.yml`

### Jobs

| Job | Description | Docker? |
|-----|-------------|---------|
| `lint-typecheck` | ESLint + TypeScript strict | No |
| `unit-tests` | 255 unit tests | No |
| `integration-tests` | 126 integration tests | Yes (PostgreSQL service) |
| `e2e-tests` | ~120 E2E tests | Yes (PostgreSQL service) |
| `coverage-check` | Verify thresholds | No |
| `build` | TypeScript compile | No |
| `deploy-preview` | Deploy PR preview | No |
| `deploy-production` | Deploy to production | No |

### Required GitHub Secrets

```yaml
CODECOV_TOKEN: <from codecov.io>
DATABASE_URL_PROD: <production database URL>
DEPLOY_PREVIEW_TOKEN: <preview deploy token>
DEPLOY_PROD_TOKEN: <production deploy token>
```

### Local CI Simulation

```bash
# Lint + Type Check
npm run lint && npx tsc --noEmit

# Unit tests (fast)
npm run test:unit

# Full suite with coverage
npm run test:coverage

# Build
npm run build
```

---

## 📊 Coverage Thresholds

**Current** (`vitest.config.ts`):
```typescript
thresholds: {
  statements: 38,  // Current: ~39%
  branches: 75,    // Current: ~92%
  functions: 38,   // Current: ~89%
  lines: 38,       // Current: ~39%
}
```

### Coverage by Layer

| Layer | Statements | Branches | Functions | Lines | Status |
|-------|------------|----------|-----------|-------|--------|
| Domain Entities | 100% | 100% | 100% | 100% | ✅ Complete |
| Use Cases | 100% | 97% | 100% | 100% | ✅ Complete |
| Controllers | 12% | 75% | 60% | 12% | ⚠️ Partial |
| Middleware | 0% | 0% | 0% | 0% | ❌ None |
| Routes | 0% | 0% | 0% | 0% | ❌ None |
| Repositories | 0% | 0% | 0% | 0% | ❌ None |

### Progressive Goals

1. **60%** - Add Controller + Middleware tests
2. **80%** - Add Repository + Route tests
3. **85%+** - Full coverage

---

## 🔧 Troubleshooting

### Tests Timeout

```bash
# Increase timeout in vitest.config.ts
testTimeout: 30000,  // 30 seconds
```

### Docker Issues

```bash
# Reset Docker
docker system prune -f

# Check Testcontainers
docker ps -a  # Look for testcontainers-* containers
```

### Database Connection Errors

```bash
# Check if PostgreSQL container is running
docker ps

# View container logs
docker logs <container-id>
```

### Flaky Tests

Common causes and fixes:
1. **Async cleanup** - Use `await` in `afterEach`
2. **Shared state** - Reset mocks in `beforeEach`, use `cleanDatabase`
3. **Timing** - Avoid `Date.now()` in tests, use fixed dates
4. **Port conflicts** - Testcontainers uses random ports

### TypeScript Errors in Tests

```bash
# Check types only
npx tsc --noEmit

# Common fix: ensure @types packages installed
npm install -D @types/supertest @types/node
```

### Import Issues

```typescript
// Use path aliases (configured in vitest.config.ts)
import { User } from '@/domain/entities/user.entity';
// NOT: import { User } from '../../../../domain/entities/user.entity';
```

---

## 📝 Conventions & Best Practices

### Naming

| Type | Pattern | Example |
|------|---------|---------|
| Test files | `*.test.ts` | `service.use-cases.test.ts` |
| Describe blocks | PascalCase + method | `describe('ServiceUseCases', () => {` |
| Test cases | `should <expected behavior>` | `it('should create service successfully', ...)` |
| Variables | camelCase | `const userToken = ...` |
| Mocks | `mock` prefix | `const mockUserRepository = ...` |

### Test Structure (AAA Pattern)

```typescript
it('should create service with valid data', async () => {
  // Arrange
  const dto = { name: 'Corte', price: 50, durationMinutes: 30 };
  mocks.serviceRepository.create.mockResolvedValue(service);

  // Act
  const result = await useCases.createService(dto);

  // Assert
  expect(result.name).toBe('Corte');
  expect(mocks.serviceRepository.create).toHaveBeenCalledWith(expect.objectContaining(dto));
});
```

### Test Isolation

- **Always** reset mocks in `beforeEach`
- **Always** clean database in integration/E2E `beforeEach`
- **Never** share state between tests
- Use `createRepositoryMocksWithDefaults()` for fresh mocks each test

### Error Testing

```typescript
// Test thrown errors
await expect(useCases.createService(invalidDto)).rejects.toThrow('Validation error');

// Test specific error types
await expect(useCases.createService(duplicateDto)).rejects.toThrow(ServiceAlreadyExistsError);

// Test HTTP errors (integration)
await request(app).post('/api/services').send(invalidDto).expect(400);
```

### Async Testing

```typescript
// Always use async/await
it('should do something async', async () => {
  const result = await someAsyncOperation();
  expect(result).toBeDefined();
});

// For multiple async operations
const [user, service] = await Promise.all([
  createUser(prisma),
  createService(prisma),
]);
```

### Data Attributes

Use `data-testid` for E2E selectors (if using browser automation):
```html
<button data-testid="submit-booking">Confirmar</button>
```

---

## 📚 Additional Resources

- [Vitest Documentation](https://vitest.dev/)
- [Supertest Documentation](https://github.com/ladjs/supertest)
- [Testcontainers Documentation](https://testcontainers.com/)
- [Prisma Testing Guide](https://www.prisma.io/docs/guides/testing)

---

## 🤝 Contributing

When adding new features:

1. **Write unit tests** for new entities/use-cases
2. **Write integration tests** for new endpoints
3. **Write E2E tests** for new user flows
4. **Update fixtures** if new static data needed
5. **Update mocks** if new external services used
6. **Run full test suite** before committing: `npm test`

---

*Last updated: 2026-12-16*
*Testing framework version: Vitest 2.x + Supertest 7.x*