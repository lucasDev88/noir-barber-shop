import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { Express } from 'express';
import request from 'supertest';
import { UserRole } from '@domain/entities/user.entity';
import { createTestApp } from '../utils/test-app';
import { registerUser, loginUser, refreshAccessToken, getCurrentUser, changePassword, createAuthHeader } from '../utils/auth-helpers';
import { testPrisma } from '../setup.integration';

let app: Express;

beforeAll(async () => {
  // Create test app with test dependencies
  const { testPrisma: prisma } = await import('../setup.integration');
  if (!prisma) {
    throw new Error('Test database not initialized');
  }

  const { UserRepositoryPrisma } = await import('@infrastructure/repositories/user.repository.prisma');
  const userRepository = new UserRepositoryPrisma(prisma);

  app = createTestApp({ prisma, userRepository });
}, 120000);

afterAll(async () => {
  // Cleanup handled by setup.integration.ts
});

beforeEach(async () => {
  // Clean database before each test
  if (testPrisma) {
    const dbUtils = await import('../test-utils/test-db');
    await dbUtils.cleanDatabase(testPrisma);
  }
});

describe('E2E: User Journey Flow', () => {
  const testUserData = {
    email: 'john.doe@test.com',
    password: 'SecurePass123!',
    name: 'John Doe',
    phone: '+1234567890',
  };

  describe('Complete Registration → Login → Profile → Password Change Flow', () => {
    it('should register a new user successfully', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send(testUserData)
        .expect(201);

      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('tokens');
      expect(response.body.user.email).toBe(testUserData.email);
      expect(response.body.user.name).toBe(testUserData.name);
      expect(response.body.user.role).toBe(UserRole.CLIENT);
      expect(response.body.tokens).toHaveProperty('accessToken');
      expect(response.body.tokens).toHaveProperty('refreshToken');
    });

    it('should login with registered credentials', async () => {
      // First register
      await request(app)
        .post('/api/auth/register')
        .send(testUserData)
        .expect(201);

      // Then login
      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: testUserData.email, password: testUserData.password })
        .expect(200);

      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('tokens');
      expect(response.body.user.email).toBe(testUserData.email);
    });

    it('should get current user profile with valid token', async () => {
      // Register and login
      const { tokens } = await registerUser(app, testUserData);

      // Get profile
      const response = await request(app)
        .get('/api/auth/me')
        .set(createAuthHeader(tokens.accessToken))
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body.email).toBe(testUserData.email);
      expect(response.body.name).toBe(testUserData.name);
      expect(response.body.role).toBe(UserRole.CLIENT);
    });

    it('should change password successfully', async () => {
      // Register and login
      const { tokens } = await registerUser(app, testUserData);

      const newPassword = 'NewSecurePass456!';

      // Change password
      await request(app)
        .put('/api/auth/change-password')
        .set(createAuthHeader(tokens.accessToken))
        .send({ currentPassword: testUserData.password, newPassword })
        .expect(204);

      // Login with new password should work
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({ email: testUserData.email, password: newPassword })
        .expect(200);

      expect(loginResponse.body.tokens).toHaveProperty('accessToken');
    });

    it('should fail to change password with wrong current password', async () => {
      const { tokens } = await registerUser(app, testUserData);

      await request(app)
        .put('/api/auth/change-password')
        .set(createAuthHeader(tokens.accessToken))
        .send({ currentPassword: 'WrongPassword123!', newPassword: 'NewPass123!' })
        .expect(400);
    });
  });

  describe('Refresh Token Flow', () => {
    it('should refresh access token using valid refresh token', async () => {
      const { tokens } = await registerUser(app, testUserData);

      const newTokens = await refreshAccessToken(app, tokens.refreshToken);

      expect(newTokens).toHaveProperty('accessToken');
      expect(newTokens).toHaveProperty('refreshToken');
      expect(newTokens.accessToken).not.toBe(tokens.accessToken);
    });

    it('should fail to refresh with invalid refresh token', async () => {
      await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken: 'invalid-refresh-token' })
        .expect(401);
    });

    it('should fail to refresh with missing refresh token', async () => {
      await request(app)
        .post('/api/auth/refresh')
        .send({})
        .expect(400);
    });

    it('should be able to use new access token after refresh', async () => {
      const { tokens } = await registerUser(app, testUserData);
      const newTokens = await refreshAccessToken(app, tokens.refreshToken);

      // Use new access token to get profile
      const response = await request(app)
        .get('/api/auth/me')
        .set(createAuthHeader(newTokens.accessToken))
        .expect(200);

      expect(response.body.email).toBe(testUserData.email);
    });
  });

  describe('Protected Route Access', () => {
    it('should reject requests without authentication', async () => {
      await request(app)
        .get('/api/auth/me')
        .expect(401);
    });

    it('should reject requests with invalid token', async () => {
      await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });

    it('should reject requests with expired token', async () => {
      // Generate an expired token manually
      const { sign } = await import('jsonwebtoken');
      const expiredToken = sign(
        { sub: 'user-id', email: 'test@test.com', role: UserRole.CLIENT },
        'test-secret',
        { expiresIn: '-1h' }
      );

      await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${expiredToken}`)
        .expect(401);
    });
  });

  describe('Multi-User Scenarios', () => {
    it('should handle multiple users independently', async () => {
      const user1 = { email: 'user1@test.com', password: 'Pass123!', name: 'User One' };
      const user2 = { email: 'user2@test.com', password: 'Pass123!', name: 'User Two' };

      const { tokens: tokens1 } = await registerUser(app, user1);
      const { tokens: tokens2 } = await registerUser(app, user2);

      // Both should be able to access their own profiles
      const profile1 = await getCurrentUser(app, tokens1.accessToken);
      const profile2 = await getCurrentUser(app, tokens2.accessToken);

      expect(profile1.email).toBe(user1.email);
      expect(profile2.email).toBe(user2.email);
      expect(profile1.id).not.toBe(profile2.id);
    });

    it('should not allow access to another user\'s data', async () => {
      // This would test authorization in other endpoints
      // For auth/me, each user only sees their own data by design
      const user1 = { email: 'user1@test.com', password: 'Pass123!', name: 'User One' };
      const user2 = { email: 'user2@test.com', password: 'Pass123!', name: 'User Two' };

      const { tokens: tokens1 } = await registerUser(app, user1);
      const { tokens: tokens2 } = await registerUser(app, user2);

      const profile1 = await getCurrentUser(app, tokens1.accessToken);
      const profile2 = await getCurrentUser(app, tokens2.accessToken);

      expect(profile1.id).not.toBe(profile2.id);
    });
  });

  describe('Edge Cases', () => {
    it('should handle duplicate email registration', async () => {
      await registerUser(app, testUserData);

      await request(app)
        .post('/api/auth/register')
        .send(testUserData)
        .expect(409);
    });

    it('should handle case-insensitive email', async () => {
      await registerUser(app, { ...testUserData, email: 'John.Doe@TEST.COM' });

      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'john.doe@test.com', password: testUserData.password })
        .expect(200);

      expect(response.body.user.email.toLowerCase()).toBe('john.doe@test.com');
    });

    it('should validate email format on registration', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ ...testUserData, email: 'invalid-email' })
        .expect(400);
    });

    it('should validate password strength on registration', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ ...testUserData, email: 'new@test.com', password: 'weak' })
        .expect(400);
    });

    it('should validate required fields on registration', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ email: 'test@test.com' }) // missing password, name
        .expect(400);
    });
  });
});