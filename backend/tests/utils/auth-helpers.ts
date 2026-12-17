import request from 'supertest';
import { Express } from 'express';
import { UserRole } from '@domain/entities/user.entity';
import { sign } from 'jsonwebtoken';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface TestUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  password?: string;
}

export async function registerUser(
  app: Express,
  userData: {
    email: string;
    password: string;
    name: string;
    phone?: string;
    role?: UserRole;
  }
): Promise<{ user: TestUser; tokens: AuthTokens }> {
  const response = await request(app)
    .post('/api/auth/register')
    .send(userData)
    .expect(201);

  return {
    user: response.body.user,
    tokens: response.body.tokens,
  };
}

export async function loginUser(
  app: Express,
  credentials: { email: string; password: string }
): Promise<{ user: TestUser; tokens: AuthTokens }> {
  const response = await request(app)
    .post('/api/auth/login')
    .send(credentials)
    .expect(200);

  return {
    user: response.body.user,
    tokens: response.body.tokens,
  };
}

export async function refreshAccessToken(
  app: Express,
  refreshToken: string
): Promise<AuthTokens> {
  const response = await request(app)
    .post('/api/auth/refresh')
    .send({ refreshToken })
    .expect(200);

  return response.body;
}

export async function getCurrentUser(
  app: Express,
  accessToken: string
): Promise<TestUser> {
  const response = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${accessToken}`)
    .expect(200);

  return response.body;
}

export async function changePassword(
  app: Express,
  accessToken: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  await request(app)
    .put('/api/auth/change-password')
    .set('Authorization', `Bearer ${accessToken}`)
    .send({ currentPassword, newPassword })
    .expect(204);
}

export function createAuthHeader(accessToken: string): { Authorization: string } {
  return { Authorization: `Bearer ${accessToken}` };
}

// Generate a valid JWT token for testing (bypassing login)
export function generateTestToken(
  user: TestUser,
  secret: string = 'test-secret',
  expiresIn: string = '1h'
): string {
  return sign(
    { sub: user.id, email: user.email, role: user.role },
    secret,
    { expiresIn }
  );
}

export function generateTestRefreshToken(
  user: TestUser,
  secret: string = 'test-refresh-secret',
  expiresIn: string = '7d'
): string {
  return sign(
    { sub: user.id, email: user.email, role: user.role },
    secret,
    { expiresIn }
  );
}

// Create authenticated request helper
export function createAuthenticatedRequest(
  app: Express,
  accessToken: string
) {
  return {
    get: (url: string) => request(app).get(url).set(createAuthHeader(accessToken)),
    post: (url: string) => request(app).post(url).set(createAuthHeader(accessToken)),
    put: (url: string) => request(app).put(url).set(createAuthHeader(accessToken)),
    patch: (url: string) => request(app).patch(url).set(createAuthHeader(accessToken)),
    delete: (url: string) => request(app).delete(url).set(createAuthHeader(accessToken)),
  };
}

// Test user factory for quick user creation
export const testUsers = {
  client: (overrides: Partial<TestUser> = {}): TestUser => ({
    id: 'test-client-id',
    email: 'client@test.com',
    name: 'Test Client',
    role: UserRole.CLIENT,
    password: 'password123',
    ...overrides,
  }),

  professional: (overrides: Partial<TestUser> = {}): TestUser => ({
    id: 'test-professional-id',
    email: 'professional@test.com',
    name: 'Test Professional',
    role: UserRole.PROFESSIONAL,
    password: 'password123',
    ...overrides,
  }),

  admin: (overrides: Partial<TestUser> = {}): TestUser => ({
    id: 'test-admin-id',
    email: 'admin@test.com',
    name: 'Test Admin',
    role: UserRole.ADMIN,
    password: 'password123',
    ...overrides,
  }),
};