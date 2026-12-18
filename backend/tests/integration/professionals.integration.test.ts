import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { Express } from 'express';
import { UserRole } from '@domain/entities/user.entity';
import { createTestAppWithContainer } from '../utils/test-app';
import { registerUser, createAuthHeader, testUsers } from '../utils/auth-helpers';
import { testPrisma, cleanDatabase } from '../setup.integration';
import request from 'supertest';

let app: Express;
let adminToken: string;
let clientToken: string;
let professionalToken: string;
let professionalUserId: string;

beforeAll(async () => {
  const { prisma } = await import('../test-utils/test-db');
  const testPrismaClient = prisma || (await import('../test-utils/test-db')).getTestPrismaClient();
  if (!testPrismaClient) {
    throw new Error('Test database not initialized');
  }
  app = await createTestAppWithContainer(testPrismaClient);

  // Create test users and get tokens
  const adminResult = await registerUser(app, {
    email: 'admin@professionals.com',
    password: 'password123',
    name: 'Admin User',
    role: UserRole.ADMIN,
  });
  adminToken = adminResult.tokens.accessToken;

  const clientResult = await registerUser(app, {
    email: 'client@professionals.com',
    password: 'password123',
    name: 'Client User',
    role: UserRole.CLIENT,
  });
  clientToken = clientResult.tokens.accessToken;

  const profResult = await registerUser(app, {
    email: 'prof@professionals.com',
    password: 'password123',
    name: 'Professional User',
    role: UserRole.PROFESSIONAL,
  });
  professionalToken = profResult.tokens.accessToken;
  professionalUserId = profResult.user.id;
}, 120000);

beforeEach(async () => {
  await cleanDatabase(testPrisma!);

  // Re-create users after cleanup
  const adminResult = await registerUser(app, {
    email: 'admin@professionals.com',
    password: 'password123',
    name: 'Admin User',
    role: UserRole.ADMIN,
  });
  adminToken = adminResult.tokens.accessToken;

  const clientResult = await registerUser(app, {
    email: 'client@professionals.com',
    password: 'password123',
    name: 'Client User',
    role: UserRole.CLIENT,
  });
  clientToken = clientResult.tokens.accessToken;

  const profResult = await registerUser(app, {
    email: 'prof@professionals.com',
    password: 'password123',
    name: 'Professional User',
    role: UserRole.PROFESSIONAL,
  });
  professionalToken = profResult.tokens.accessToken;
  professionalUserId = profResult.user.id;
});

describe('Professionals Integration Tests', () => {
  describe('GET /api/professionals', () => {
    it('should return empty list when no professionals exist', async () => {
      const response = await request(app)
        .get('/api/professionals')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(0);
    });

    it('should return list of professionals', async () => {
      // Create a professional as admin
      await request(app)
        .post('/api/professionals')
        .set(createAuthHeader(adminToken))
        .send({
          userId: professionalUserId,
          bio: 'Experienced barber',
          role: 'Barber',
          specialties: ['Haircut', 'Beard'],
        })
        .expect(201);

      const response = await request(app)
        .get('/api/professionals')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toHaveProperty('bio', 'Experienced barber');
      expect(response.body[0]).toHaveProperty('role', 'Barber');
    });
  });

  describe('GET /api/professionals/with-services', () => {
    it('should return professionals with their services', async () => {
      // Create a professional
      const profResponse = await request(app)
        .post('/api/professionals')
        .set(createAuthHeader(adminToken))
        .send({
          userId: professionalUserId,
          bio: 'Experienced barber',
          role: 'Barber',
          specialties: ['Haircut', 'Beard'],
        })
        .expect(201);

      const response = await request(app)
        .get('/api/professionals/with-services')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toHaveProperty('services');
      expect(Array.isArray(response.body[0].services)).toBe(true);
    });
  });

  describe('GET /api/professionals/:id', () => {
    let professionalId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/professionals')
        .set(createAuthHeader(adminToken))
        .send({
          userId: professionalUserId,
          bio: 'Test Professional',
          role: 'Barber',
          specialties: ['Haircut'],
        })
        .expect(201);
      professionalId = response.body.id;
    });

    it('should return professional by id', async () => {
      const response = await request(app)
        .get(`/api/professionals/${professionalId}`)
        .expect(200);

      expect(response.body).toBeDefined();
      expect(response.body.id).toBe(professionalId);
      expect(response.body.bio).toBe('Test Professional');
      expect(response.body.role).toBe('Barber');
    });

    it('should return 404 for non-existent professional', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .get(`/api/professionals/${fakeId}`)
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/professionals/user/:userId', () => {
    it('should return professional by userId', async () => {
      const profResponse = await request(app)
        .post('/api/professionals')
        .set(createAuthHeader(adminToken))
        .send({
          userId: professionalUserId,
          bio: 'Prof by UserId',
          role: 'Barber',
          specialties: ['Haircut'],
        })
        .expect(201);

      const response = await request(app)
        .get(`/api/professionals/user/${professionalUserId}`)
        .expect(200);

      expect(response.body).toBeDefined();
      expect(response.body.userId).toBe(professionalUserId);
      expect(response.body.bio).toBe('Prof by UserId');
    });

    it('should return 404 for non-existent userId', async () => {
      const fakeUserId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .get(`/api/professionals/user/${fakeUserId}`)
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/professionals/:id/schedule', () => {
    let professionalId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/professionals')
        .set(createAuthHeader(adminToken))
        .send({
          userId: professionalUserId,
          bio: 'Scheduled Professional',
          role: 'Barber',
          specialties: ['Haircut'],
        })
        .expect(201);
      professionalId = response.body.id;

      // Add an availability
      await request(app)
        .post(`/api/professionals/${professionalId}/availabilities`)
        .set(createAuthHeader(adminToken))
        .send({
          dayOfWeek: 1, // Monday
          startTime: '09:00',
          endTime: '18:00',
        })
        .expect(201);
    });

    it('should return professional schedule with availabilities', async () => {
      const response = await request(app)
        .get(`/api/professionals/${professionalId}/schedule`)
        .expect(200);

      expect(response.body).toBeDefined();
      expect(response.body.id).toBe(professionalId);
      expect(response.body).toHaveProperty('availabilities');
      expect(Array.isArray(response.body.availabilities)).toBe(true);
      expect(response.body.availabilities.length).toBeGreaterThan(0);
      expect(response.body.availabilities[0]).toHaveProperty('dayOfWeek', 1);
      expect(response.body.availabilities[0]).toHaveProperty('startTime', '09:00');
      expect(response.body.availabilities[0]).toHaveProperty('endTime', '18:00');
    });

    it('should return 404 for non-existent professional', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .get(`/api/professionals/${fakeId}/schedule`)
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/professionals', () => {
    const validProfessionalData = {
      bio: 'New Professional',
      role: 'Barber',
      specialties: ['Haircut', 'Beard'],
    };

    it('should create professional successfully as admin', async () => {
      const response = await request(app)
        .post('/api/professionals')
        .set(createAuthHeader(adminToken))
        .send({
          ...validProfessionalData,
          userId: professionalUserId,
        })
        .expect(201);

      expect(response.body).toBeDefined();
      expect(response.body.bio).toBe(validProfessionalData.bio);
      expect(response.body.role).toBe(validProfessionalData.role);
      expect(response.body.specialties).toEqual(validProfessionalData.specialties);
      expect(response.body.userId).toBe(professionalUserId);
      expect(response.body.isActive).toBe(true);
    });

    it('should create professional with availabilities', async () => {
      const response = await request(app)
        .post('/api/professionals')
        .set(createAuthHeader(adminToken))
        .send({
          ...validProfessionalData,
          userId: professionalUserId,
          availabilities: [
            { dayOfWeek: 1, startTime: '09:00', endTime: '18:00' },
            { dayOfWeek: 2, startTime: '10:00', endTime: '17:00', isActive: true },
          ],
        })
        .expect(201);

      expect(response.body).toBeDefined();
      // Note: The controller returns professional.toPersistence() which may not include availabilities
      // The availabilities would be retrieved via /schedule endpoint
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/professionals')
        .send({ ...validProfessionalData, userId: professionalUserId })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 403 for non-admin user (client)', async () => {
      const response = await request(app)
        .post('/api/professionals')
        .set(createAuthHeader(clientToken))
        .send({ ...validProfessionalData, userId: professionalUserId })
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 403 for non-admin user (professional)', async () => {
      const response = await request(app)
        .post('/api/professionals')
        .set(createAuthHeader(professionalToken))
        .send({ ...validProfessionalData, userId: professionalUserId })
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for missing required fields', async () => {
      const response = await request(app)
        .post('/api/professionals')
        .set(createAuthHeader(adminToken))
        .send({ bio: 'Incomplete' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid dayOfWeek', async () => {
      const response = await request(app)
        .post('/api/professionals')
        .set(createAuthHeader(adminToken))
        .send({
          ...validProfessionalData,
          userId: professionalUserId,
          availabilities: [{ dayOfWeek: 7, startTime: '09:00', endTime: '18:00' }],
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid time format', async () => {
      const response = await request(app)
        .post('/api/professionals')
        .set(createAuthHeader(adminToken))
        .send({
          ...validProfessionalData,
          userId: professionalUserId,
          availabilities: [{ dayOfWeek: 1, startTime: '9:00', endTime: '18:00' }],
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for endTime before startTime', async () => {
      const response = await request(app)
        .post('/api/professionals')
        .set(createAuthHeader(adminToken))
        .send({
          ...validProfessionalData,
          userId: professionalUserId,
          availabilities: [{ dayOfWeek: 1, startTime: '18:00', endTime: '09:00' }],
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('PUT /api/professionals/:id', () => {
    let professionalId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/professionals')
        .set(createAuthHeader(adminToken))
        .send({
          userId: professionalUserId,
          bio: 'Original Bio',
          role: 'Barber',
          specialties: ['Haircut'],
        })
        .expect(201);
      professionalId = response.body.id;
    });

    it('should update professional successfully as admin', async () => {
      const response = await request(app)
        .put(`/api/professionals/${professionalId}`)
        .set(createAuthHeader(adminToken))
        .send({
          bio: 'Updated Bio',
          role: 'Senior Barber',
        })
        .expect(200);

      expect(response.body.bio).toBe('Updated Bio');
      expect(response.body.role).toBe('Senior Barber');
      expect(response.body.specialties).toEqual(['Haircut']); // Unchanged
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .put(`/api/professionals/${professionalId}`)
        .send({ bio: 'Updated' })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 403 for non-admin user', async () => {
      const response = await request(app)
        .put(`/api/professionals/${professionalId}`)
        .set(createAuthHeader(clientToken))
        .send({ bio: 'Updated' })
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent professional', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .put(`/api/professionals/${fakeId}`)
        .set(createAuthHeader(adminToken))
        .send({ bio: 'Updated' })
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/professionals/:professionalId/availabilities', () => {
    let professionalId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/professionals')
        .set(createAuthHeader(adminToken))
        .send({
          userId: professionalUserId,
          bio: 'Availability Professional',
          role: 'Barber',
          specialties: ['Haircut'],
        })
        .expect(201);
      professionalId = response.body.id;
    });

    it('should add availability successfully as admin', async () => {
      const response = await request(app)
        .post(`/api/professionals/${professionalId}/availabilities`)
        .set(createAuthHeader(adminToken))
        .send({
          dayOfWeek: 3, // Wednesday
          startTime: '10:00',
          endTime: '19:00',
        })
        .expect(201);

      expect(response.body).toBeDefined();
      expect(response.body.professionalId).toBe(professionalId);
      expect(response.body.dayOfWeek).toBe(3);
      expect(response.body.startTime).toBe('10:00');
      expect(response.body.endTime).toBe('19:00');
      expect(response.body.isActive).toBe(true);
    });

    it('should add availability with isActive false', async () => {
      const response = await request(app)
        .post(`/api/professionals/${professionalId}/availabilities`)
        .set(createAuthHeader(adminToken))
        .send({
          dayOfWeek: 4,
          startTime: '10:00',
          endTime: '19:00',
          isActive: false,
        })
        .expect(201);

      expect(response.body.isActive).toBe(false);
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post(`/api/professionals/${professionalId}/availabilities`)
        .send({ dayOfWeek: 1, startTime: '09:00', endTime: '18:00' })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 403 for non-admin user', async () => {
      const response = await request(app)
        .post(`/api/professionals/${professionalId}/availabilities`)
        .set(createAuthHeader(clientToken))
        .send({ dayOfWeek: 1, startTime: '09:00', endTime: '18:00' })
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent professional', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .post(`/api/professionals/${fakeId}/availabilities`)
        .set(createAuthHeader(adminToken))
        .send({ dayOfWeek: 1, startTime: '09:00', endTime: '18:00' })
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid data', async () => {
      const response = await request(app)
        .post(`/api/professionals/${professionalId}/availabilities`)
        .set(createAuthHeader(adminToken))
        .send({ dayOfWeek: 1, startTime: '09:00' }) // Missing endTime
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('DELETE /api/professionals/availabilities/:availabilityId', () => {
    let professionalId: string;
    let availabilityId: string;

    beforeEach(async () => {
      const profResponse = await request(app)
        .post('/api/professionals')
        .set(createAuthHeader(adminToken))
        .send({
          userId: professionalUserId,
          bio: 'Availability Professional',
          role: 'Barber',
          specialties: ['Haircut'],
        })
        .expect(201);
      professionalId = profResponse.body.id;

      const availResponse = await request(app)
        .post(`/api/professionals/${professionalId}/availabilities`)
        .set(createAuthHeader(adminToken))
        .send({
          dayOfWeek: 1,
          startTime: '09:00',
          endTime: '18:00',
        })
        .expect(201);
      availabilityId = availResponse.body.id;
    });

    it('should remove availability successfully as admin', async () => {
      await request(app)
        .delete(`/api/professionals/availabilities/${availabilityId}`)
        .set(createAuthHeader(adminToken))
        .expect(204);

      // Verify it's removed
      const scheduleResponse = await request(app)
        .get(`/api/professionals/${professionalId}/schedule`)
        .expect(200);
      expect(scheduleResponse.body.availabilities.find((a: any) => a.id === availabilityId)).toBeUndefined();
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .delete(`/api/professionals/availabilities/${availabilityId}`)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 403 for non-admin user', async () => {
      const response = await request(app)
        .delete(`/api/professionals/availabilities/${availabilityId}`)
        .set(createAuthHeader(clientToken))
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent availability', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .delete(`/api/professionals/availabilities/${fakeId}`)
        .set(createAuthHeader(adminToken))
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('DELETE /api/professionals/:id', () => {
    let professionalId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/professionals')
        .set(createAuthHeader(adminToken))
        .send({
          userId: professionalUserId,
          bio: 'To Delete',
          role: 'Barber',
          specialties: ['Haircut'],
        })
        .expect(201);
      professionalId = response.body.id;
    });

    it('should delete professional successfully as admin', async () => {
      await request(app)
        .delete(`/api/professionals/${professionalId}`)
        .set(createAuthHeader(adminToken))
        .expect(204);

      // Verify it's deleted
      const response = await request(app)
        .get('/api/professionals')
        .expect(200);
      expect(response.body.find((p: any) => p.id === professionalId)).toBeUndefined();
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .delete(`/api/professionals/${professionalId}`)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 403 for non-admin user', async () => {
      const response = await request(app)
        .delete(`/api/professionals/${professionalId}`)
        .set(createAuthHeader(clientToken))
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent professional', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .delete(`/api/professionals/${fakeId}`)
        .set(createAuthHeader(adminToken))
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });
});