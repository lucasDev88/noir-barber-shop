import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { Express } from 'express';
import { UserRole } from '@domain/entities/user.entity';
import { createTestAppWithContainer } from '../utils/test-app';
import { registerUser, loginUser, createAuthHeader, testUsers } from '../utils/auth-helpers';
import { testPrisma, cleanDatabase } from '../setup.integration';
import request from 'supertest';

let app: Express;
let adminToken: string;
let clientToken: string;
let professionalToken: string;

beforeAll(async () => {
  const { prisma } = await import('../test-utils/test-db');
  const testPrismaClient = prisma || (await import('../test-utils/test-db')).getTestPrismaClient();
  if (!testPrismaClient) {
    throw new Error('Test database not initialized');
  }
  app = await createTestAppWithContainer(testPrismaClient);

  // Create test users and get tokens
  const adminResult = await registerUser(app, {
    email: 'admin@services.com',
    password: 'password123',
    name: 'Admin User',
    role: UserRole.ADMIN,
  });
  adminToken = adminResult.tokens.accessToken;

  const clientResult = await registerUser(app, {
    email: 'client@services.com',
    password: 'password123',
    name: 'Client User',
    role: UserRole.CLIENT,
  });
  clientToken = clientResult.tokens.accessToken;

  const profResult = await registerUser(app, {
    email: 'prof@services.com',
    password: 'password123',
    name: 'Professional User',
    role: UserRole.PROFESSIONAL,
  });
  professionalToken = profResult.tokens.accessToken;
}, 120000);

beforeEach(async () => {
  await cleanDatabase(testPrisma!);

  // Re-create users after cleanup
  const adminResult = await registerUser(app, {
    email: 'admin@services.com',
    password: 'password123',
    name: 'Admin User',
    role: UserRole.ADMIN,
  });
  adminToken = adminResult.tokens.accessToken;

  const clientResult = await registerUser(app, {
    email: 'client@services.com',
    password: 'password123',
    name: 'Client User',
    role: UserRole.CLIENT,
  });
  clientToken = clientResult.tokens.accessToken;

  const profResult = await registerUser(app, {
    email: 'prof@services.com',
    password: 'password123',
    name: 'Professional User',
    role: UserRole.PROFESSIONAL,
  });
  professionalToken = profResult.tokens.accessToken;
});

describe('Services Integration Tests', () => {
  describe('GET /api/services', () => {
    it('should return empty list when no services exist', async () => {
      const response = await request(app)
        .get('/api/services')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(0);
    });

    it('should return list of active services', async () => {
      // Create a service as admin
      await request(app)
        .post('/api/services')
        .set(createAuthHeader(adminToken))
        .send({
          name: 'Haircut',
          description: 'Basic haircut service',
          price: 3000,
          durationMinutes: 30,
          icon: 'scissors',
        })
        .expect(201);

      const response = await request(app)
        .get('/api/services')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toHaveProperty('name', 'Haircut');
    });

    it('should support includeInactive query parameter', async () => {
      // Create and then delete a service (soft delete makes it inactive)
      const createResponse = await request(app)
        .post('/api/services')
        .set(createAuthHeader(adminToken))
        .send({
          name: 'To Delete',
          description: 'Will be deleted',
          price: 1000,
          durationMinutes: 15,
          icon: 'trash',
        })
        .expect(201);

      const serviceId = createResponse.body.id;

      // Delete the service
      await request(app)
        .delete(`/api/services/${serviceId}`)
        .set(createAuthHeader(adminToken))
        .expect(204);

      // By default, inactive services are not returned
      const defaultResponse = await request(app)
        .get('/api/services')
        .expect(200);
      expect(defaultResponse.body.find((s: any) => s.id === serviceId)).toBeUndefined();

      // With includeInactive=true, it should be returned
      const withInactiveResponse = await request(app)
        .get('/api/services?includeInactive=true')
        .expect(200);
      expect(withInactiveResponse.body.find((s: any) => s.id === serviceId)).toBeDefined();
    });
  });

  describe('GET /api/services/popular', () => {
    it('should return popular services', async () => {
      await request(app)
        .post('/api/services')
        .set(createAuthHeader(adminToken))
        .send({
          name: 'Popular Cut',
          description: 'Most popular service',
          price: 5000,
          durationMinutes: 45,
          icon: 'star',
          popular: true,
        })
        .expect(201);

      await request(app)
        .post('/api/services')
        .set(createAuthHeader(adminToken))
        .send({
          name: 'Regular Cut',
          description: 'Regular service',
          price: 3000,
          durationMinutes: 30,
          icon: 'scissors',
          popular: false,
        })
        .expect(201);

      const response = await request(app)
        .get('/api/services/popular')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(1);
      expect(response.body[0].name).toBe('Popular Cut');
      expect(response.body[0].popular).toBe(true);
    });
  });

  describe('GET /api/services/:id', () => {
    let serviceId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/services')
        .set(createAuthHeader(adminToken))
        .send({
          name: 'Test Service',
          description: 'Test service description',
          price: 4000,
          durationMinutes: 30,
          icon: 'test',
        })
        .expect(201);
      serviceId = response.body.id;
    });

    it('should return service by id', async () => {
      const response = await request(app)
        .get(`/api/services/${serviceId}`)
        .expect(200);

      expect(response.body).toBeDefined();
      expect(response.body.id).toBe(serviceId);
      expect(response.body.name).toBe('Test Service');
      expect(response.body.price).toBe(4000);
    });

    it('should return 404 for non-existent service', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .get(`/api/services/${fakeId}`)
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/services', () => {
    const validServiceData = {
      name: 'New Service',
      description: 'New service description',
      price: 3500,
      durationMinutes: 30,
      icon: 'new-icon',
    };

    it('should create service successfully as admin', async () => {
      const response = await request(app)
        .post('/api/services')
        .set(createAuthHeader(adminToken))
        .send(validServiceData)
        .expect(201);

      expect(response.body).toBeDefined();
      expect(response.body.name).toBe(validServiceData.name);
      expect(response.body.price).toBe(validServiceData.price);
      expect(response.body.durationMinutes).toBe(validServiceData.durationMinutes);
      expect(response.body.icon).toBe(validServiceData.icon);
      expect(response.body.isActive).toBe(true);
      expect(response.body.popular).toBe(false);
    });

    it('should create service with all optional fields', async () => {
      const response = await request(app)
        .post('/api/services')
        .set(createAuthHeader(adminToken))
        .send({
          ...validServiceData,
          imageUrl: 'https://example.com/image.jpg',
          popular: true,
          isActive: false,
        })
        .expect(201);

      expect(response.body.imageUrl).toBe('https://example.com/image.jpg');
      expect(response.body.popular).toBe(true);
      expect(response.body.isActive).toBe(false);
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/services')
        .send(validServiceData)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 403 for non-admin user (client)', async () => {
      const response = await request(app)
        .post('/api/services')
        .set(createAuthHeader(clientToken))
        .send(validServiceData)
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 403 for non-admin user (professional)', async () => {
      const response = await request(app)
        .post('/api/services')
        .set(createAuthHeader(professionalToken))
        .send(validServiceData)
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for missing required fields', async () => {
      const response = await request(app)
        .post('/api/services')
        .set(createAuthHeader(adminToken))
        .send({ name: 'Incomplete' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid price (negative)', async () => {
      const response = await request(app)
        .post('/api/services')
        .set(createAuthHeader(adminToken))
        .send({ ...validServiceData, price: -100 })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid duration (zero)', async () => {
      const response = await request(app)
        .post('/api/services')
        .set(createAuthHeader(adminToken))
        .send({ ...validServiceData, durationMinutes: 0 })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid imageUrl', async () => {
      const response = await request(app)
        .post('/api/services')
        .set(createAuthHeader(adminToken))
        .send({ ...validServiceData, imageUrl: 'not-a-url' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('PUT /api/services/:id', () => {
    let serviceId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/services')
        .set(createAuthHeader(adminToken))
        .send({
          name: 'Original Service',
          description: 'Original description',
          price: 3000,
          durationMinutes: 30,
          icon: 'original',
        })
        .expect(201);
      serviceId = response.body.id;
    });

    it('should update service successfully as admin', async () => {
      const response = await request(app)
        .put(`/api/services/${serviceId}`)
        .set(createAuthHeader(adminToken))
        .send({
          name: 'Updated Service',
          price: 4000,
        })
        .expect(200);

      expect(response.body.name).toBe('Updated Service');
      expect(response.body.price).toBe(4000);
      expect(response.body.description).toBe('Original description'); // Unchanged
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .put(`/api/services/${serviceId}`)
        .send({ name: 'Updated' })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 403 for non-admin user', async () => {
      const response = await request(app)
        .put(`/api/services/${serviceId}`)
        .set(createAuthHeader(clientToken))
        .send({ name: 'Updated' })
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent service', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .put(`/api/services/${fakeId}`)
        .set(createAuthHeader(adminToken))
        .send({ name: 'Updated' })
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid data', async () => {
      const response = await request(app)
        .put(`/api/services/${serviceId}`)
        .set(createAuthHeader(adminToken))
        .send({ price: -500 })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should allow setting imageUrl to null', async () => {
      // First set an imageUrl
      await request(app)
        .put(`/api/services/${serviceId}`)
        .set(createAuthHeader(adminToken))
        .send({ imageUrl: 'https://example.com/image.jpg' })
        .expect(200);

      // Then set it to null
      const response = await request(app)
        .put(`/api/services/${serviceId}`)
        .set(createAuthHeader(adminToken))
        .send({ imageUrl: null })
        .expect(200);

      expect(response.body.imageUrl).toBeNull();
    });
  });

  describe('DELETE /api/services/:id', () => {
    let serviceId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/services')
        .set(createAuthHeader(adminToken))
        .send({
          name: 'To Delete',
          description: 'Will be deleted',
          price: 1000,
          durationMinutes: 15,
          icon: 'trash',
        })
        .expect(201);
      serviceId = response.body.id;
    });

    it('should delete service successfully as admin', async () => {
      await request(app)
        .delete(`/api/services/${serviceId}`)
        .set(createAuthHeader(adminToken))
        .expect(204);

      // Verify it's deleted (soft delete - not returned in default list)
      const response = await request(app)
        .get('/api/services')
        .expect(200);
      expect(response.body.find((s: any) => s.id === serviceId)).toBeUndefined();
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .delete(`/api/services/${serviceId}`)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 403 for non-admin user', async () => {
      const response = await request(app)
        .delete(`/api/services/${serviceId}`)
        .set(createAuthHeader(clientToken))
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent service', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .delete(`/api/services/${fakeId}`)
        .set(createAuthHeader(adminToken))
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });
});