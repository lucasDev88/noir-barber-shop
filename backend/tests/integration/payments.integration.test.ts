import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { Express } from 'express';
import { UserRole, AppointmentStatus } from '@domain/entities/user.entity';
import { PaymentStatus } from '@domain/entities/payment.entity';
import { createTestAppWithContainer } from '../utils/test-app';
import { registerUser, createAuthHeader, testUsers } from '../utils/auth-helpers';
import { testPrisma, cleanDatabase } from '../setup.integration';
import request from 'supertest';

let app: Express;
let adminToken: string;
let clientToken: string;
let professionalToken: string;
let clientUserId: string;
let professionalUserId: string;
let professionalId: string;
let serviceId: string;
let appointmentId: string;

beforeAll(async () => {
  const { prisma } = await import('../test-utils/test-db');
  const testPrismaClient = prisma || (await import('../test-utils/test-db')).getTestPrismaClient();
  if (!testPrismaClient) {
    throw new Error('Test database not initialized');
  }
  app = await createTestAppWithContainer(testPrismaClient);

  // Create test users and get tokens
  const adminResult = await registerUser(app, {
    email: 'admin@payments.com',
    password: 'password123',
    name: 'Admin User',
    role: UserRole.ADMIN,
  });
  adminToken = adminResult.tokens.accessToken;

  const clientResult = await registerUser(app, {
    email: 'client@payments.com',
    password: 'password123',
    name: 'Client User',
    role: UserRole.CLIENT,
  });
  clientToken = clientResult.tokens.accessToken;
  clientUserId = clientResult.user.id;

  const profResult = await registerUser(app, {
    email: 'prof@payments.com',
    password: 'password123',
    name: 'Professional User',
    role: UserRole.PROFESSIONAL,
  });
  professionalToken = profResult.tokens.accessToken;
  professionalUserId = profResult.user.id;

  // Create a professional
  const profResponse = await request(app)
    .post('/api/professionals')
    .set(createAuthHeader(adminToken))
    .send({
      userId: professionalUserId,
      bio: 'Test Professional',
      role: 'Barber',
      specialties: ['Haircut', 'Beard'],
    })
    .expect(201);
  professionalId = profResponse.body.id;

  // Add availability for Monday
  await request(app)
    .post(`/api/professionals/${professionalId}/availabilities`)
    .set(createAuthHeader(adminToken))
    .send({
      dayOfWeek: 1, // Monday
      startTime: '09:00',
      endTime: '18:00',
    })
    .expect(201);

  // Create a service
  const serviceResponse = await request(app)
    .post('/api/services')
    .set(createAuthHeader(adminToken))
    .send({
      name: 'Test Service',
      description: 'Test service description',
      price: 5000,
      durationMinutes: 30,
      icon: 'scissors',
    })
    .expect(201);
  serviceId = serviceResponse.body.id;

  // Create an appointment
  const monday = getNextMonday();
  const dateStr = formatDate(monday);

  const apptResponse = await request(app)
    .post('/api/appointments')
    .set(createAuthHeader(clientToken))
    .send({
      clientId: clientUserId,
      professionalId,
      serviceId,
      date: dateStr,
      time: '10:00',
    })
    .expect(201);
  appointmentId = apptResponse.body.id;
}, 120000);

beforeEach(async () => {
  await cleanDatabase(testPrisma!);

  // Re-create users after cleanup
  const adminResult = await registerUser(app, {
    email: 'admin@payments.com',
    password: 'password123',
    name: 'Admin User',
    role: UserRole.ADMIN,
  });
  adminToken = adminResult.tokens.accessToken;

  const clientResult = await registerUser(app, {
    email: 'client@payments.com',
    password: 'password123',
    name: 'Client User',
    role: UserRole.CLIENT,
  });
  clientToken = clientResult.tokens.accessToken;
  clientUserId = clientResult.user.id;

  const profResult = await registerUser(app, {
    email: 'prof@payments.com',
    password: 'password123',
    name: 'Professional User',
    role: UserRole.PROFESSIONAL,
  });
  professionalToken = profResult.tokens.accessToken;
  professionalUserId = profResult.user.id;

  // Create a professional
  const profResponse = await request(app)
    .post('/api/professionals')
    .set(createAuthHeader(adminToken))
    .send({
      userId: professionalUserId,
      bio: 'Test Professional',
      role: 'Barber',
      specialties: ['Haircut', 'Beard'],
    })
    .expect(201);
  professionalId = profResponse.body.id;

  // Add availability for Monday
  await request(app)
    .post(`/api/professionals/${professionalId}/availabilities`)
    .set(createAuthHeader(adminToken))
    .send({
      dayOfWeek: 1, // Monday
      startTime: '09:00',
      endTime: '18:00',
    })
    .expect(201);

  // Create a service
  const serviceResponse = await request(app)
    .post('/api/services')
    .set(createAuthHeader(adminToken))
    .send({
      name: 'Test Service',
      description: 'Test service description',
      price: 5000,
      durationMinutes: 30,
      icon: 'scissors',
    })
    .expect(201);
  serviceId = serviceResponse.body.id;

  // Create an appointment
  const monday = getNextMonday();
  const dateStr = formatDate(monday);

  const apptResponse = await request(app)
    .post('/api/appointments')
    .set(createAuthHeader(clientToken))
    .send({
      clientId: clientUserId,
      professionalId,
      serviceId,
      date: dateStr,
      time: '10:00',
    })
    .expect(201);
  appointmentId = apptResponse.body.id;
});

// Helper functions
function getNextMonday(): Date {
  const date = new Date();
  const day = date.getDay();
  const diff = (day === 0 ? 1 : 8) - day; // Next Monday
  date.setDate(date.getDate() + diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

describe('Payments Integration Tests', () => {
  describe('GET /api/payments', () => {
    it('should return empty list when no payments exist', async () => {
      const response = await request(app)
        .get('/api/payments')
        .set(createAuthHeader(clientToken))
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(0);
    });

    it('should return payments for authenticated user', async () => {
      // Create a payment
      await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientToken))
        .send({
          appointmentId,
          amount: 5000,
          provider: 'stripe',
          providerId: 'pi_test123',
        })
        .expect(201);

      const response = await request(app)
        .get('/api/payments')
        .set(createAuthHeader(clientToken))
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toHaveProperty('userId', clientUserId);
    });

    it('should allow admin to see all payments with userId filter', async () => {
      // Create a payment as client
      await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientToken))
        .send({
          appointmentId,
          amount: 5000,
          provider: 'stripe',
        })
        .expect(201);

      // Admin can see all payments
      const response = await request(app)
        .get(`/api/payments?userId=${clientUserId}`)
        .set(createAuthHeader(adminToken))
        .expect(200);

      expect(response.body.length).toBeGreaterThan(0);
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get('/api/payments')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 403 for client trying to see other user payments', async () => {
      const response = await request(app)
        .get(`/api/payments?userId=other-user-id`)
        .set(createAuthHeader(clientToken))
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/payments/by-status', () => {
    it('should return payments by status for admin', async () => {
      await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientToken))
        .send({
          appointmentId,
          amount: 5000,
          provider: 'stripe',
        })
        .expect(201);

      const response = await request(app)
        .get(`/api/payments/by-status?status=${PaymentStatus.PENDING}`)
        .set(createAuthHeader(adminToken))
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0].status).toBe(PaymentStatus.PENDING);
    });

    it('should return 403 for non-admin', async () => {
      const response = await request(app)
        .get(`/api/payments/by-status?status=${PaymentStatus.PENDING}`)
        .set(createAuthHeader(clientToken))
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid status', async () => {
      const response = await request(app)
        .get('/api/payments/by-status?status=INVALID')
        .set(createAuthHeader(adminToken))
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get('/api/payments/by-status?status=PENDING')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/payments/:id', () => {
    let paymentId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientToken))
        .send({
          appointmentId,
          amount: 5000,
          provider: 'stripe',
        })
        .expect(201);
      paymentId = response.body.id;
    });

    it('should return payment by id for owner', async () => {
      const response = await request(app)
        .get(`/api/payments/${paymentId}`)
        .set(createAuthHeader(clientToken))
        .expect(200);

      expect(response.body).toBeDefined();
      expect(response.body.id).toBe(paymentId);
      expect(response.body.amount).toBe(5000);
      expect(response.body.status).toBe(PaymentStatus.PENDING);
    });

    it('should allow admin to see any payment', async () => {
      const response = await request(app)
        .get(`/api/payments/${paymentId}`)
        .set(createAuthHeader(adminToken))
        .expect(200);

      expect(response.body.id).toBe(paymentId);
    });

    it('should return 403 for non-owner non-admin', async () => {
      // Create another client
      const otherClientResult = await registerUser(app, {
        email: 'other@payments.com',
        password: 'password123',
        name: 'Other Client',
        role: UserRole.CLIENT,
      });
      const otherClientToken = otherClientResult.tokens.accessToken;

      const response = await request(app)
        .get(`/api/payments/${paymentId}`)
        .set(createAuthHeader(otherClientToken))
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent payment', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .get(`/api/payments/${fakeId}`)
        .set(createAuthHeader(clientToken))
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get(`/api/payments/${paymentId}`)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/payments/appointment/:appointmentId', () => {
    let paymentId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientToken))
        .send({
          appointmentId,
          amount: 5000,
          provider: 'stripe',
        })
        .expect(201);
      paymentId = response.body.id;
    });

    it('should return payment by appointment id for owner', async () => {
      const response = await request(app)
        .get(`/api/payments/appointment/${appointmentId}`)
        .set(createAuthHeader(clientToken))
        .expect(200);

      expect(response.body).toBeDefined();
      expect(response.body.id).toBe(paymentId);
      expect(response.body.appointmentId).toBe(appointmentId);
    });

    it('should allow admin to see any appointment payment', async () => {
      const response = await request(app)
        .get(`/api/payments/appointment/${appointmentId}`)
        .set(createAuthHeader(adminToken))
        .expect(200);

      expect(response.body.id).toBe(paymentId);
    });

    it('should return 403 for non-owner non-admin', async () => {
      const otherClientResult = await registerUser(app, {
        email: 'other@payments.com',
        password: 'password123',
        name: 'Other Client',
        role: UserRole.CLIENT,
      });
      const otherClientToken = otherClientResult.tokens.accessToken;

      const response = await request(app)
        .get(`/api/payments/appointment/${appointmentId}`)
        .set(createAuthHeader(otherClientToken))
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for appointment without payment', async () => {
      // Create another appointment
      const monday = getNextMonday();
      const dateStr = formatDate(monday);

      const apptResponse = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientToken))
        .send({
          clientId: clientUserId,
          professionalId,
          serviceId,
          date: dateStr,
          time: '11:00',
        })
        .expect(201);

      const response = await request(app)
        .get(`/api/payments/appointment/${apptResponse.body.id}`)
        .set(createAuthHeader(clientToken))
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/payments', () => {
    const validPaymentData = {
      appointmentId: '', // Will be set in tests
      amount: 5000,
      provider: 'stripe',
      providerId: 'pi_test123',
    };

    beforeEach(() => {
      validPaymentData.appointmentId = appointmentId;
    });

    it('should create payment successfully for appointment owner', async () => {
      const response = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientToken))
        .send(validPaymentData)
        .expect(201);

      expect(response.body).toBeDefined();
      expect(response.body.appointmentId).toBe(appointmentId);
      expect(response.body.userId).toBe(clientUserId);
      expect(response.body.amount).toBe(5000);
      expect(response.body.provider).toBe('stripe');
      expect(response.body.providerId).toBe('pi_test123');
      expect(response.body.status).toBe(PaymentStatus.PENDING);
    });

    it('should create payment without providerId', async () => {
      const response = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientToken))
        .send({
          appointmentId,
          amount: 5000,
          provider: 'mercado_pago',
        })
        .expect(201);

      expect(response.body.provider).toBe('mercado_pago');
      expect(response.body.providerId).toBeUndefined();
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/payments')
        .send(validPaymentData)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for missing required fields', async () => {
      const response = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientToken))
        .send({ appointmentId })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid amount', async () => {
      const response = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientToken))
        .send({ ...validPaymentData, amount: -100 })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent appointment', async () => {
      const fakeAppointmentId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientToken))
        .send({ ...validPaymentData, appointmentId: fakeAppointmentId })
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 409 for duplicate payment on same appointment', async () => {
      // Create first payment
      await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientToken))
        .send(validPaymentData)
        .expect(201);

      // Try to create second payment for same appointment
      const response = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientToken))
        .send(validPaymentData)
        .expect(409);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 403 when user tries to create payment for another user\'s appointment', async () => {
      // Create another client and their appointment
      const otherClientResult = await registerUser(app, {
        email: 'other2@payments.com',
        password: 'password123',
        name: 'Other Client 2',
        role: UserRole.CLIENT,
      });
      const otherClientToken = otherClientResult.tokens.accessToken;
      const otherClientId = otherClientResult.user.id;

      const monday = getNextMonday();
      const dateStr = formatDate(monday);

      const otherApptResponse = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(otherClientToken))
        .send({
          clientId: otherClientId,
          professionalId,
          serviceId,
          date: dateStr,
          time: '11:00',
        })
        .expect(201);

      // First client tries to create payment for other client's appointment
      const response = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientToken))
        .send({
          appointmentId: otherApptResponse.body.id,
          amount: 5000,
          provider: 'stripe',
        })
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/payments/:id/process', () => {
    let paymentId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientToken))
        .send({
          appointmentId,
          amount: 5000,
          provider: 'stripe',
        })
        .expect(201);
      paymentId = response.body.id;
    });

    it('should process payment successfully as admin', async () => {
      const response = await request(app)
        .post(`/api/payments/${paymentId}/process`)
        .set(createAuthHeader(adminToken))
        .send({
          providerId: 'ch_123456',
          success: true,
        })
        .expect(200);

      expect(response.body.status).toBe(PaymentStatus.PAID);
      expect(response.body.providerId).toBe('ch_123456');
      expect(response.body.paidAt).toBeDefined();
    });

    it('should process payment successfully as system webhook (via webhook endpoint)', async () => {
      // Use webhook endpoint which uses system:webhook as requesterId
      const response = await request(app)
        .post('/api/payments/webhook')
        .send({
          paymentId,
          providerId: 'ch_123456',
          success: true,
        })
        .expect(200);

      expect(response.body.status).toBe(PaymentStatus.PAID);
      expect(response.body.providerId).toBe('ch_123456');
    });

    it('should mark payment as failed on failure', async () => {
      const response = await request(app)
        .post(`/api/payments/${paymentId}/process`)
        .set(createAuthHeader(adminToken))
        .send({
          providerId: 'ch_123456',
          success: false,
        })
        .expect(200);

      expect(response.body.status).toBe(PaymentStatus.FAILED);
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post(`/api/payments/${paymentId}/process`)
        .send({ providerId: 'ch_123', success: true })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 403 for non-owner non-admin non-system', async () => {
      const otherClientResult = await registerUser(app, {
        email: 'other3@payments.com',
        password: 'password123',
        name: 'Other Client 3',
        role: UserRole.CLIENT,
      });
      const otherClientToken = otherClientResult.tokens.accessToken;

      const response = await request(app)
        .post(`/api/payments/${paymentId}/process`)
        .set(createAuthHeader(otherClientToken))
        .send({ providerId: 'ch_123', success: true })
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent payment', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .post(`/api/payments/${fakeId}/process`)
        .set(createAuthHeader(adminToken))
        .send({ providerId: 'ch_123', success: true })
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid request body', async () => {
      const response = await request(app)
        .post(`/api/payments/${paymentId}/process`)
        .set(createAuthHeader(adminToken))
        .send({ success: true }) // Missing providerId
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/payments/:id/refund', () => {
    let paidPaymentId: string;

    beforeEach(async () => {
      // Create and pay a payment
      const paymentResponse = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientToken))
        .send({
          appointmentId,
          amount: 5000,
          provider: 'stripe',
        })
        .expect(201);

      // Process payment to PAID status
      await request(app)
        .post(`/api/payments/${paymentResponse.body.id}/process`)
        .set(createAuthHeader(adminToken))
        .send({ providerId: 'ch_123456', success: true })
        .expect(200);

      paidPaymentId = paymentResponse.body.id;
    });

    it('should refund payment successfully as owner', async () => {
      const response = await request(app)
        .post(`/api/payments/${paidPaymentId}/refund`)
        .set(createAuthHeader(clientToken))
        .send({})
        .expect(200);

      expect(response.body.status).toBe(PaymentStatus.REFUNDED);
    });

    it('should refund payment successfully as admin', async () => {
      // Create another paid payment
      const paymentResponse = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientToken))
        .send({
          appointmentId,
          amount: 5000,
          provider: 'stripe',
        })
        .expect(201);

      await request(app)
        .post(`/api/payments/${paymentResponse.body.id}/process`)
        .set(createAuthHeader(adminToken))
        .send({ providerId: 'ch_123456', success: true })
        .expect(200);

      const response = await request(app)
        .post(`/api/payments/${paymentResponse.body.id}/refund`)
        .set(createAuthHeader(adminToken))
        .send({})
        .expect(200);

      expect(response.body.status).toBe(PaymentStatus.REFUNDED);
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post(`/api/payments/${paidPaymentId}/refund`)
        .send({})
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 403 for non-owner non-admin', async () => {
      const otherClientResult = await registerUser(app, {
        email: 'other4@payments.com',
        password: 'password123',
        name: 'Other Client 4',
        role: UserRole.CLIENT,
      });
      const otherClientToken = otherClientResult.tokens.accessToken;

      const response = await request(app)
        .post(`/api/payments/${paidPaymentId}/refund`)
        .set(createAuthHeader(otherClientToken))
        .send({})
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent payment', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .post(`/api/payments/${fakeId}/refund`)
        .set(createAuthHeader(adminToken))
        .send({})
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for non-paid payment', async () => {
      // Create a pending payment
      const paymentResponse = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientToken))
        .send({
          appointmentId,
          amount: 5000,
          provider: 'stripe',
        })
        .expect(201);

      const response = await request(app)
        .post(`/api/payments/${paymentResponse.body.id}/refund`)
        .set(createAuthHeader(clientToken))
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for already refunded payment', async () => {
      // Refund once
      await request(app)
        .post(`/api/payments/${paidPaymentId}/refund`)
        .set(createAuthHeader(clientToken))
        .send({})
        .expect(200);

      // Try to refund again
      const response = await request(app)
        .post(`/api/payments/${paidPaymentId}/refund`)
        .set(createAuthHeader(clientToken))
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/payments/webhook', () => {
    let paymentId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientToken))
        .send({
          appointmentId,
          amount: 5000,
          provider: 'stripe',
        })
        .expect(201);
      paymentId = response.body.id;
    });

    it('should process webhook successfully', async () => {
      const response = await request(app)
        .post('/api/payments/webhook')
        .send({
          paymentId,
          providerId: 'ch_webhook123',
          success: true,
        })
        .expect(200);

      expect(response.body.status).toBe(PaymentStatus.PAID);
      expect(response.body.providerId).toBe('ch_webhook123');
    });

    it('should mark payment as failed via webhook', async () => {
      const response = await request(app)
        .post('/api/payments/webhook')
        .send({
          paymentId,
          providerId: 'ch_webhook123',
          success: false,
        })
        .expect(200);

      expect(response.body.status).toBe(PaymentStatus.FAILED);
    });

    it('should return 400 for missing paymentId', async () => {
      const response = await request(app)
        .post('/api/payments/webhook')
        .send({ providerId: 'ch_123', success: true })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for missing providerId', async () => {
      const response = await request(app)
        .post('/api/payments/webhook')
        .send({ paymentId, success: true })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for missing success field', async () => {
      const response = await request(app)
        .post('/api/payments/webhook')
        .send({ paymentId, providerId: 'ch_123' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid success type', async () => {
      const response = await request(app)
        .post('/api/payments/webhook')
        .send({ paymentId, providerId: 'ch_123', success: 'yes' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent payment', async () => {
      const response = await request(app)
        .post('/api/payments/webhook')
        .send({
          paymentId: '00000000-0000-0000-0000-000000000000',
          providerId: 'ch_123',
          success: true,
        })
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('DELETE /api/payments/:id', () => {
    let paymentId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientToken))
        .send({
          appointmentId,
          amount: 5000,
          provider: 'stripe',
        })
        .expect(201);
      paymentId = response.body.id;
    });

    it('should delete payment successfully as admin', async () => {
      await request(app)
        .delete(`/api/payments/${paymentId}`)
        .set(createAuthHeader(adminToken))
        .expect(204);

      // Verify it's deleted
      const response = await request(app)
        .get('/api/payments')
        .set(createAuthHeader(adminToken))
        .expect(200);
      expect(response.body.find((p: any) => p.id === paymentId)).toBeUndefined();
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .delete(`/api/payments/${paymentId}`)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 403 for non-admin', async () => {
      const response = await request(app)
        .delete(`/api/payments/${paymentId}`)
        .set(createAuthHeader(clientToken))
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent payment', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .delete(`/api/payments/${fakeId}`)
        .set(createAuthHeader(adminToken))
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });
});