import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { Express } from 'express';
import { UserRole } from '@domain/entities/user.entity';
import { createTestAppWithContainer } from '../utils/test-app';
import { registerUser, loginUser, refreshAccessToken, getCurrentUser, changePassword, createAuthHeader, testUsers, generateTestToken } from '../utils/auth-helpers';
import { testPrisma, cleanDatabase } from '../setup.integration';

let app: Express;

beforeAll(async () => {
  const { prisma } = await import('../test-utils/test-db');
  const testPrismaClient = prisma || (await import('../test-utils/test-db')).getTestPrismaClient();
  if (!testPrismaClient) {
    throw new Error('Test database not initialized');
  }
  app = await createTestAppWithContainer(testPrismaClient);
}, 120000);

beforeEach(async () => {
  await cleanDatabase(testPrisma!);
});

describe('Auth Integration Tests', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new client user successfully', async () => {
      const userData = {
        email: 'newclient@test.com',
        password: 'password123',
        name: 'New Client',
        phone: '+1234567890',
      };

      const response = await registerUser(app, userData);

      expect(response.user).toBeDefined();
      expect(response.user.email).toBe(userData.email);
      expect(response.user.name).toBe(userData.name);
      expect(response.user.role).toBe(UserRole.CLIENT);
      expect(response.tokens).toBeDefined();
      expect(response.tokens.accessToken).toBeDefined();
      expect(response.tokens.refreshToken).toBeDefined();
    });

    it('should register a new professional user successfully', async () => {
      const userData = {
        email: 'newprof@test.com',
        password: 'password123',
        name: 'New Professional',
        phone: '+1234567890',
        role: UserRole.PROFESSIONAL,
      };

      const response = await registerUser(app, userData);

      expect(response.user).toBeDefined();
      expect(response.user.email).toBe(userData.email);
      expect(response.user.role).toBe(UserRole.PROFESSIONAL);
    });

    it('should return 400 for invalid email', async () => {
      const userData = {
        email: 'invalid-email',
        password: 'password123',
        name: 'Test User',
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for short password', async () => {
      const userData = {
        email: 'test@test.com',
        password: 'short',
        name: 'Test User',
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for missing required fields', async () => {
      const userData = {
        email: 'test@test.com',
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 409 for duplicate email', async () => {
      const userData = {
        email: 'duplicate@test.com',
        password: 'password123',
        name: 'Test User',
      };

      await registerUser(app, userData);

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(409);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await registerUser(app, {
        email: 'login@test.com',
        password: 'password123',
        name: 'Login User',
      });
    });

    it('should login successfully with correct credentials', async () => {
      const response = await loginUser(app, {
        email: 'login@test.com',
        password: 'password123',
      });

      expect(response.user).toBeDefined();
      expect(response.user.email).toBe('login@test.com');
      expect(response.tokens).toBeDefined();
      expect(response.tokens.accessToken).toBeDefined();
      expect(response.tokens.refreshToken).toBeDefined();
    });

    it('should return 401 for wrong password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'login@test.com',
          password: 'wrongpassword',
        })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 for non-existent user', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@test.com',
          password: 'password123',
        })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for missing credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/auth/refresh', () => {
    let refreshToken: string;

    beforeEach(async () => {
      const result = await registerUser(app, {
        email: 'refresh@test.com',
        password: 'password123',
        name: 'Refresh User',
      });
      refreshToken = result.tokens.refreshToken;
    });

    it('should refresh access token successfully', async () => {
      const tokens = await refreshAccessToken(app, refreshToken);

      expect(tokens).toBeDefined();
      expect(tokens.accessToken).toBeDefined();
      expect(tokens.refreshToken).toBeDefined();
      expect(tokens.accessToken).not.toBe(refreshToken);
    });

    it('should return 401 for invalid refresh token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken: 'invalid-token' })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 for missing refresh token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 for expired refresh token', async () => {
      const expiredToken = generateTestToken(
        testUsers.client({ id: 'expired-user', email: 'expired@test.com' }),
        'test-refresh-secret',
        '-1h' // Expired 1 hour ago
      );

      const response = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken: expiredToken })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/auth/me', () => {
    let accessToken: string;
    let userId: string;

    beforeEach(async () => {
      const result = await registerUser(app, {
        email: 'me@test.com',
        password: 'password123',
        name: 'Me User',
      });
      accessToken = result.tokens.accessToken;
      userId = result.user.id;
    });

    it('should return current user profile', async () => {
      const user = await getCurrentUser(app, accessToken);

      expect(user).toBeDefined();
      expect(user.id).toBe(userId);
      expect(user.email).toBe('me@test.com');
      expect(user.name).toBe('Me User');
      expect(user.role).toBe(UserRole.CLIENT);
    });

    it('should return 401 without authorization header', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 with invalid access token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 with expired access token', async () => {
      const expiredToken = generateTestToken(
        testUsers.client({ id: 'expired-user', email: 'expired@test.com' }),
        'test-secret',
        '-1h'
      );

      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${expiredToken}`)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('PUT /api/auth/change-password', () => {
    let accessToken: string;

    beforeEach(async () => {
      const result = await registerUser(app, {
        email: 'changepass@test.com',
        password: 'password123',
        name: 'Change Pass User',
      });
      accessToken = result.tokens.accessToken;
    });

    it('should change password successfully', async () => {
      await changePassword(app, accessToken, 'password123', 'newpassword456');

      // Verify new password works
      const loginResponse = await loginUser(app, {
        email: 'changepass@test.com',
        password: 'newpassword456',
      });

      expect(loginResponse.user).toBeDefined();
      expect(loginResponse.tokens).toBeDefined();
    });

    it('should return 400 for wrong current password', async () => {
      const response = await request(app)
        .put('/api/auth/change-password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ currentPassword: 'wrongpassword', newPassword: 'newpassword456' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for short new password', async () => {
      const response = await request(app)
        .put('/api/auth/change-password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ currentPassword: 'password123', newPassword: 'short' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 without authorization header', async () => {
      const response = await request(app)
        .put('/api/auth/change-password')
        .send({ currentPassword: 'password123', newPassword: 'newpassword456' })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for missing fields', async () => {
      const response = await request(app)
        .put('/api/auth/change-password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ currentPassword: 'password123' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });
});

// Import request for direct use in some tests
import request from 'supertest';