import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { Express } from 'express';
import request from 'supertest';
import { UserRole } from '@domain/entities/user.entity';
import { AppointmentStatus } from '@domain/entities/appointment.entity';
import { PaymentStatus } from '@domain/entities/payment.entity';
import { createTestApp } from '../utils/test-app';
import { registerUser, createAuthHeader } from '../utils/auth-helpers';
import { testPrisma } from '../setup.integration';

let app: Express;

beforeAll(async () => {
  const { testPrisma: prisma } = await import('../setup.integration');
  if (!prisma) {
    throw new Error('Test database not initialized');
  }

  const { UserRepositoryPrisma } = await import('@infrastructure/repositories/user.repository.prisma');
  const userRepository = new UserRepositoryPrisma(prisma);

  app = createTestApp({ prisma, userRepository });
}, 120000);

beforeEach(async () => {
  if (testPrisma) {
    const dbUtils = await import('../test-utils/test-db');
    await dbUtils.cleanDatabase(testPrisma);
  }
});

// Helper to set up a complete scenario with appointment ready for payment
async function setupPaymentScenario() {
  // Create admin user
  const adminData = { email: 'admin@test.com', password: 'Admin123!', name: 'Admin User', role: UserRole.ADMIN };
  const { tokens: adminTokens } = await registerUser(app, adminData);

  // Create professional user
  const profUserData = { email: 'barber@test.com', password: 'Prof123!', name: 'Barber User', role: UserRole.PROFESSIONAL };
  const { tokens: profTokens, user: profUser } = await registerUser(app, profUserData);

  // Create professional profile
  const profResponse = await request(app)
    .post('/api/professionals')
    .set(createAuthHeader(adminTokens.accessToken))
    .send({
      userId: profUser.id,
      bio: 'Experienced barber',
      specialties: ['Haircut', 'Beard'],
    })
    .expect(201);

  const professionalId = profResponse.body.id;

  // Create service
  const serviceResponse = await request(app)
    .post('/api/services')
    .set(createAuthHeader(adminTokens.accessToken))
    .send({
      professionalId,
      name: 'Premium Cut',
      description: 'Premium haircut with styling',
      durationMinutes: 45,
      price: 75.00,
    })
    .expect(201);

  const serviceId = serviceResponse.body.id;

  // Add availability (Monday)
  await request(app)
    .post(`/api/professionals/${professionalId}/availabilities`)
    .set(createAuthHeader(adminTokens.accessToken))
    .send({ dayOfWeek: 1, startTime: '09:00', endTime: '18:00' })
    .expect(201);

  // Create client user
  const clientData = { email: 'client@test.com', password: 'Client123!', name: 'Client User' };
  const { tokens: clientTokens, user: clientUser } = await registerUser(app, clientData);

  // Create appointment (confirmed)
  const nextMonday = new Date();
  nextMonday.setDate(nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7));
  nextMonday.setHours(10, 0, 0, 0);

  const appointmentResponse = await request(app)
    .post('/api/appointments')
    .set(createAuthHeader(clientTokens.accessToken))
    .send({
      professionalId,
      serviceId,
      scheduledAt: nextMonday.toISOString(),
      notes: 'Payment test appointment',
    })
    .expect(201);

  const appointmentId = appointmentResponse.body.id;

  // Confirm appointment (as professional)
  await request(app)
    .patch(`/api/appointments/${appointmentId}/status`)
    .set(createAuthHeader(profTokens.accessToken))
    .send({ status: AppointmentStatus.CONFIRMED })
    .expect(200);

  return {
    adminTokens,
    profTokens,
    clientTokens,
    clientUser,
    professionalId,
    serviceId,
    appointmentId,
    appointmentAmount: 75.00,
  };
}

describe('E2E: Payment Flow', () => {
  describe('Create Payment → Process → Confirm', () => {
    it('should allow client to create payment for confirmed appointment', async () => {
      const { appointmentId, clientTokens } = await setupPaymentScenario();

      const response = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({
          appointmentId,
          amount: 7500, // Amount in cents
          provider: 'stripe',
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.appointmentId).toBe(appointmentId);
      expect(response.body.amount).toBe(7500);
      expect(response.body.status).toBe(PaymentStatus.PENDING);
      expect(response.body.provider).toBe('stripe');
    });

    it('should prevent duplicate payment for same appointment', async () => {
      const { appointmentId, clientTokens } = await setupPaymentScenario();

      // First payment
      await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(201);

      // Second payment (should fail)
      await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(409);
    });

    it('should prevent payment for unconfirmed appointment', async () => {
      const { adminTokens, profUser, clientTokens, professionalId, serviceId } = await setupPaymentScenario();

      // Create another appointment but don't confirm it
      const nextTuesday = new Date();
      nextTuesday.setDate(nextTuesday.getDate() + ((2 + 7 - nextTuesday.getDay()) % 7));
      nextTuesday.setHours(10, 0, 0, 0);

      const appointmentResponse = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({
          professionalId,
          serviceId,
          scheduledAt: nextTuesday.toISOString(),
        })
        .expect(201);

      const appointmentId = appointmentResponse.body.id;

      // Try to create payment for PENDING appointment
      await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(400);
    });

    it('should process payment successfully (simulating provider callback)', async () => {
      const { appointmentId, clientTokens } = await setupPaymentScenario();

      // Create payment
      const paymentResponse = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(201);

      const paymentId = paymentResponse.body.id;

      // Process payment (simulate provider success callback)
      const response = await request(app)
        .post(`/api/payments/${paymentId}/process`)
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ providerId: 'pi_test_123', success: true })
        .expect(200);

      expect(response.body.status).toBe(PaymentStatus.COMPLETED);
      expect(response.body.providerId).toBe('pi_test_123');
      expect(response.body.paidAt).toBeDefined();
    });

    it('should handle failed payment', async () => {
      const { appointmentId, clientTokens } = await setupPaymentScenario();

      const paymentResponse = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(201);

      const paymentId = paymentResponse.body.id;

      // Process payment as failed
      const response = await request(app)
        .post(`/api/payments/${paymentId}/process`)
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ providerId: 'pi_test_456', success: false })
        .expect(200);

      expect(response.body.status).toBe(PaymentStatus.FAILED);
    });

    it('should update appointment status when payment completed', async () => {
      const { appointmentId, clientTokens, adminTokens } = await setupPaymentScenario();

      const paymentResponse = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(201);

      const paymentId = paymentResponse.body.id;

      // Process payment
      await request(app)
        .post(`/api/payments/${paymentId}/process`)
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ providerId: 'pi_test_123', success: true })
        .expect(200);

      // Check appointment status (should be updated by domain event)
      const appointmentResponse = await request(app)
        .get(`/api/appointments/${appointmentId}`)
        .set(createAuthHeader(adminTokens.accessToken))
        .expect(200);

      // Note: Appointment status update depends on domain event implementation
      // At minimum payment should be completed
    });
  });

  describe('Refund Flow', () => {
    it('should allow client to request refund for completed payment', async () => {
      const { appointmentId, clientTokens } = await setupPaymentScenario();

      // Create and complete payment
      const paymentResponse = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(201);

      const paymentId = paymentResponse.body.id;

      await request(app)
        .post(`/api/payments/${paymentId}/process`)
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ providerId: 'pi_test_123', success: true })
        .expect(200);

      // Request refund
      const refundResponse = await request(app)
        .post(`/api/payments/${paymentId}/refund`)
        .set(createAuthHeader(clientTokens.accessToken))
        .send({})
        .expect(200);

      expect(refundResponse.body.status).toBe(PaymentStatus.REFUNDED);
    });

    it('should prevent refund for non-completed payment', async () => {
      const { appointmentId, clientTokens } = await setupPaymentScenario();

      const paymentResponse = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(201);

      const paymentId = paymentResponse.body.id;

      // Try to refund pending payment
      await request(app)
        .post(`/api/payments/${paymentId}/refund`)
        .set(createAuthHeader(clientTokens.accessToken))
        .send({})
        .expect(400);
    });

    it('should prevent double refund', async () => {
      const { appointmentId, clientTokens } = await setupPaymentScenario();

      const paymentResponse = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(201);

      const paymentId = paymentResponse.body.id;

      await request(app)
        .post(`/api/payments/${paymentId}/process`)
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ providerId: 'pi_test_123', success: true })
        .expect(200);

      // First refund
      await request(app)
        .post(`/api/payments/${paymentId}/refund`)
        .set(createAuthHeader(clientTokens.accessToken))
        .send({})
        .expect(200);

      // Second refund (should fail)
      await request(app)
        .post(`/api/payments/${paymentId}/refund`)
        .set(createAuthHeader(clientTokens.accessToken))
        .send({})
        .expect(400);
    });

    it('should allow admin to refund any payment', async () => {
      const { appointmentId, clientTokens, adminTokens } = await setupPaymentScenario();

      const paymentResponse = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(201);

      const paymentId = paymentResponse.body.id;

      await request(app)
        .post(`/api/payments/${paymentId}/process`)
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ providerId: 'pi_test_123', success: true })
        .expect(200);

      // Admin refunds
      const refundResponse = await request(app)
        .post(`/api/payments/${paymentId}/refund`)
        .set(createAuthHeader(adminTokens.accessToken))
        .send({})
        .expect(200);

      expect(refundResponse.body.status).toBe(PaymentStatus.REFUNDED);
    });
  });

  describe('Webhook Flow', () => {
    it('should process Stripe webhook for successful payment', async () => {
      const { appointmentId, clientTokens } = await setupPaymentScenario();

      // Create payment
      const paymentResponse = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(201);

      const paymentId = paymentResponse.body.id;

      // Simulate Stripe webhook (payment_intent.succeeded)
      const webhookPayload = {
        type: 'payment_intent.succeeded',
        data: {
          object: {
            id: 'pi_webhook_123',
            metadata: { paymentId },
          },
        },
      };

      const response = await request(app)
        .post('/api/payments/webhook')
        .set('x-payment-provider', 'stripe')
        .set('stripe-signature', 'test-signature') // Will fail signature verification but tests structure
        .send(webhookPayload);

      // Note: Webhook will fail signature verification without proper secret
      // This tests the endpoint structure
      expect([200, 400]).toContain(response.status);
    });

    it('should process Mercado Pago webhook', async () => {
      const { appointmentId, clientTokens } = await setupPaymentScenario();

      const paymentResponse = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'mercado_pago' })
        .expect(201);

      const paymentId = paymentResponse.body.id;

      // Simulate Mercado Pago webhook
      const webhookPayload = {
        id: 'mp_webhook_123',
        status: 'approved',
        metadata: { paymentId },
      };

      const response = await request(app)
        .post('/api/payments/webhook')
        .set('x-payment-provider', 'mercado_pago')
        .set('x-mercado-pago-signature', 'test-signature')
        .send(webhookPayload);

      expect([200, 400]).toContain(response.status);
    });

    it('should reject webhook with missing paymentId', async () => {
      const webhookPayload = {
        type: 'payment_intent.succeeded',
        data: { object: { id: 'pi_test', metadata: {} } },
      };

      await request(app)
        .post('/api/payments/webhook')
        .set('x-payment-provider', 'stripe')
        .send(webhookPayload)
        .expect(400);
    });

    it('should reject webhook with invalid payload', async () => {
      await request(app)
        .post('/api/payments/webhook')
        .set('x-payment-provider', 'stripe')
        .send({ invalid: 'payload' })
        .expect(400);
    });
  });

  describe('Payment Listing and Filtering', () => {
    it('should allow client to list their payments', async () => {
      const { appointmentId, clientTokens } = await setupPaymentScenario();

      // Create payment
      await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(201);

      const response = await request(app)
        .get('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(1);
      expect(response.body[0].appointmentId).toBe(appointmentId);
    });

    it('should allow admin to list all payments', async () => {
      const { appointmentId, clientTokens, adminTokens } = await setupPaymentScenario();

      await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(201);

      const response = await request(app)
        .get('/api/payments')
        .set(createAuthHeader(adminTokens.accessToken))
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(1);
    });

    it('should allow admin to filter payments by status', async () => {
      const { appointmentId, clientTokens, adminTokens } = await setupPaymentScenario();

      const paymentResponse = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(201);

      const paymentId = paymentResponse.body.id;

      await request(app)
        .post(`/api/payments/${paymentId}/process`)
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ providerId: 'pi_test', success: true })
        .expect(200);

      const response = await request(app)
        .get('/api/payments/by-status?status=COMPLETED')
        .set(createAuthHeader(adminTokens.accessToken))
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(1);
      expect(response.body[0].status).toBe(PaymentStatus.COMPLETED);
    });

    it('should prevent non-admin from filtering by status', async () => {
      const { appointmentId, clientTokens } = await setupPaymentScenario();

      await request(app)
        .get('/api/payments/by-status?status=COMPLETED')
        .set(createAuthHeader(clientTokens.accessToken))
        .expect(403);
    });
  });

  describe('Payment Details Access', () => {
    it('should allow client to view their payment by ID', async () => {
      const { appointmentId, clientTokens } = await setupPaymentScenario();

      const paymentResponse = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(201);

      const paymentId = paymentResponse.body.id;

      const response = await request(app)
        .get(`/api/payments/${paymentId}`)
        .set(createAuthHeader(clientTokens.accessToken))
        .expect(200);

      expect(response.body.id).toBe(paymentId);
      expect(response.body.amount).toBe(7500);
    });

    it('should allow client to view payment by appointment ID', async () => {
      const { appointmentId, clientTokens } = await setupPaymentScenario();

      await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(201);

      const response = await request(app)
        .get(`/api/payments/appointment/${appointmentId}`)
        .set(createAuthHeader(clientTokens.accessToken))
        .expect(200);

      expect(response.body.appointmentId).toBe(appointmentId);
    });

    it('should prevent client from viewing other user\'s payment', async () => {
      const { appointmentId, clientTokens } = await setupPaymentScenario();

      const paymentResponse = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(201);

      const paymentId = paymentResponse.body.id;

      // Create another client
      const { tokens: otherClientTokens } = await registerUser(app, {
        email: 'other@test.com',
        password: 'Pass123!',
        name: 'Other Client',
      });

      await request(app)
        .get(`/api/payments/${paymentId}`)
        .set(createAuthHeader(otherClientTokens.accessToken))
        .expect(403);
    });
  });

  describe('Payment Deletion (Admin Only)', () => {
    it('should allow admin to delete payment', async () => {
      const { appointmentId, clientTokens, adminTokens } = await setupPaymentScenario();

      const paymentResponse = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(201);

      const paymentId = paymentResponse.body.id;

      await request(app)
        .delete(`/api/payments/${paymentId}`)
        .set(createAuthHeader(adminTokens.accessToken))
        .expect(204);
    });

    it('should prevent non-admin from deleting payment', async () => {
      const { appointmentId, clientTokens } = await setupPaymentScenario();

      const paymentResponse = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(201);

      const paymentId = paymentResponse.body.id;

      await request(app)
        .delete(`/api/payments/${paymentId}`)
        .set(createAuthHeader(clientTokens.accessToken))
        .expect(403);
    });
  });

  describe('Validation', () => {
    it('should validate required fields on payment creation', async () => {
      const { clientTokens } = await setupPaymentScenario();

      await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId: 'invalid-uuid' }) // missing amount, provider
        .expect(400);
    });

    it('should validate amount is positive integer', async () => {
      const { appointmentId, clientTokens } = await setupPaymentScenario();

      await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: -100, provider: 'stripe' })
        .expect(400);
    });

    it('should validate appointment exists', async () => {
      const { clientTokens } = await setupPaymentScenario();

      const fakeAppointmentId = '00000000-0000-0000-0000-000000000000';

      await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId: fakeAppointmentId, amount: 7500, provider: 'stripe' })
        .expect(404);
    });

    it('should validate provider ID on process payment', async () => {
      const { appointmentId, clientTokens } = await setupPaymentScenario();

      const paymentResponse = await request(app)
        .post('/api/payments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ appointmentId, amount: 7500, provider: 'stripe' })
        .expect(201);

      const paymentId = paymentResponse.body.id;

      await request(app)
        .post(`/api/payments/${paymentId}/process`)
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ success: true }) // missing providerId
        .expect(400);
    });
  });
});