import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { Express } from 'express';
import request from 'supertest';
import { UserRole } from '@domain/entities/user.entity';
import { AppointmentStatus } from '@domain/entities/appointment.entity';
import { createTestApp } from '../utils/test-app';
import { registerUser, loginUser, createAuthHeader } from '../utils/auth-helpers';
import { testPrisma } from '../setup.integration';
import { v4 as uuidv4 } from 'uuid';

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

describe('E2E: Booking Flow', () => {
  // Helper to create a complete test scenario with professional, service, and availabilities
  async function setupBookingScenario() {
    // Create admin user
    const adminData = { email: 'admin@test.com', password: 'Admin123!', name: 'Admin User', role: UserRole.ADMIN };
    const { tokens: adminTokens } = await registerUser(app, adminData);

    // Create professional user
    const profUserData = { email: 'barber@test.com', password: 'Prof123!', name: 'Barber User', role: UserRole.PROFESSIONAL };
    const { tokens: profTokens, user: profUser } = await registerUser(app, profUserData);

    // Create professional profile (as admin)
    const profResponse = await request(app)
      .post('/api/professionals')
      .set(createAuthHeader(adminTokens.accessToken))
      .send({
        userId: profUser.id,
        bio: 'Experienced barber with 10+ years',
        specialties: ['Haircut', 'Fade', 'Beard'],
      })
      .expect(201);

    const professionalId = profResponse.body.id;

    // Create service (as admin)
    const serviceResponse = await request(app)
      .post('/api/services')
      .set(createAuthHeader(adminTokens.accessToken))
      .send({
        professionalId,
        name: 'Classic Haircut',
        description: 'Traditional haircut with scissors',
        durationMinutes: 30,
        price: 35.00,
      })
      .expect(201);

    const serviceId = serviceResponse.body.id;

    // Add availabilities (Monday-Friday 9am-6pm)
    const availabilities = [];
    for (let day = 1; day <= 5; day++) {
      const availResponse = await request(app)
        .post(`/api/professionals/${professionalId}/availabilities`)
        .set(createAuthHeader(adminTokens.accessToken))
        .send({
          dayOfWeek: day,
          startTime: '09:00',
          endTime: '18:00',
        })
        .expect(201);
      availabilities.push(availResponse.body);
    }

    // Create client user
    const clientData = { email: 'client@test.com', password: 'Client123!', name: 'Client User' };
    const { tokens: clientTokens, user: clientUser } = await registerUser(app, clientData);

    return {
      adminTokens,
      profTokens,
      profUser,
      professionalId,
      serviceId,
      clientTokens,
      clientUser,
      availabilities,
    };
  }

  describe('Complete Booking Flow: List → Schedule → Confirm', () => {
    it('should allow client to list professionals', async () => {
      const { professionalId, clientTokens } = await setupBookingScenario();

      const response = await request(app)
        .get('/api/professionals')
        .set(createAuthHeader(clientTokens.accessToken))
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toHaveProperty('id', professionalId);
    });

    it('should allow client to view professional schedule', async () => {
      const { professionalId, clientTokens } = await setupBookingScenario();

      const response = await request(app)
        .get(`/api/professionals/${professionalId}/schedule`)
        .set(createAuthHeader(clientTokens.accessToken))
        .expect(200);

      expect(response.body).toHaveProperty('availabilities');
      expect(Array.isArray(response.body.availabilities)).toBe(true);
      expect(response.body.availabilities.length).toBe(5); // Mon-Fri
    });

    it('should allow client to view available slots for a specific date', async () => {
      const { professionalId, clientTokens } = await setupBookingScenario();

      // Get next Monday
      const nextMonday = new Date();
      nextMonday.setDate(nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7));
      const dateStr = nextMonday.toISOString().split('T')[0];

      const response = await request(app)
        .get(`/api/appointments/professional/${professionalId}/slots?date=${dateStr}`)
        .set(createAuthHeader(clientTokens.accessToken))
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      // Should have multiple 30-minute slots from 9am to 6pm
    });

    it('should allow client to create an appointment', async () => {
      const { professionalId, serviceId, clientTokens, clientUser } = await setupBookingScenario();

      // Get next Monday 10:00 AM
      const nextMonday = new Date();
      nextMonday.setDate(nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7));
      nextMonday.setHours(10, 0, 0, 0);

      const response = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({
          professionalId,
          serviceId,
          scheduledAt: nextMonday.toISOString(),
          notes: 'Please trim the sides',
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.clientId).toBe(clientUser.id);
      expect(response.body.professionalId).toBe(professionalId);
      expect(response.body.serviceId).toBe(serviceId);
      expect(response.body.status).toBe(AppointmentStatus.PENDING);
      expect(response.body.notes).toBe('Please trim the sides');
    });

    it('should allow client to list their appointments', async () => {
      const { professionalId, serviceId, clientTokens } = await setupBookingScenario();

      // Create appointment first
      const nextMonday = new Date();
      nextMonday.setDate(nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7));
      nextMonday.setHours(10, 0, 0, 0);

      await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ professionalId, serviceId, scheduledAt: nextMonday.toISOString() })
        .expect(201);

      // List appointments
      const response = await request(app)
        .get('/api/appointments')
        .set(createAuthHeader(clientTokens.accessToken))
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(1);
      expect(response.body[0].status).toBe(AppointmentStatus.PENDING);
    });

    it('should allow professional to confirm appointment', async () => {
      const { professionalId, serviceId, clientTokens, profTokens } = await setupBookingScenario();

      // Create appointment as client
      const nextMonday = new Date();
      nextMonday.setDate(nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7));
      nextMonday.setHours(10, 0, 0, 0);

      const createResponse = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ professionalId, serviceId, scheduledAt: nextMonday.toISOString() })
        .expect(201);

      const appointmentId = createResponse.body.id;

      // Professional confirms
      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}/status`)
        .set(createAuthHeader(profTokens.accessToken))
        .send({ status: AppointmentStatus.CONFIRMED })
        .expect(200);

      expect(response.body.status).toBe(AppointmentStatus.CONFIRMED);
    });
  });

  describe('Appointment Cancellation Flow', () => {
    it('should allow client to cancel their appointment', async () => {
      const { professionalId, serviceId, clientTokens } = await setupBookingScenario();

      // Create appointment
      const nextMonday = new Date();
      nextMonday.setDate(nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7));
      nextMonday.setHours(10, 0, 0, 0);

      const createResponse = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ professionalId, serviceId, scheduledAt: nextMonday.toISOString() })
        .expect(201);

      const appointmentId = createResponse.body.id;

      // Client cancels
      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}/status`)
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ status: AppointmentStatus.CANCELLED })
        .expect(200);

      expect(response.body.status).toBe(AppointmentStatus.CANCELLED);
    });

    it('should allow professional to cancel appointment', async () => {
      const { professionalId, serviceId, clientTokens, profTokens } = await setupBookingScenario();

      // Create appointment
      const nextMonday = new Date();
      nextMonday.setDate(nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7));
      nextMonday.setHours(10, 0, 0, 0);

      const createResponse = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ professionalId, serviceId, scheduledAt: nextMonday.toISOString() })
        .expect(201);

      const appointmentId = createResponse.body.id;

      // Professional cancels
      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}/status`)
        .set(createAuthHeader(profTokens.accessToken))
        .send({ status: AppointmentStatus.CANCELLED })
        .expect(200);

      expect(response.body.status).toBe(AppointmentStatus.CANCELLED);
    });

    it('should make cancelled slot available again', async () => {
      const { professionalId, serviceId, clientTokens, adminTokens } = await setupBookingScenario();

      // Get next Monday
      const nextMonday = new Date();
      nextMonday.setDate(nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7));
      const dateStr = nextMonday.toISOString().split('T')[0];

      // Check initial available slots
      const initialSlots = await request(app)
        .get(`/api/appointments/professional/${professionalId}/slots?date=${dateStr}`)
        .set(createAuthHeader(clientTokens.accessToken))
        .expect(200);

      const initialSlotCount = initialSlots.body.length;

      // Create appointment at 10:00 AM
      const appointmentTime = new Date(nextMonday);
      appointmentTime.setHours(10, 0, 0, 0);

      const createResponse = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ professionalId, serviceId, scheduledAt: appointmentTime.toISOString() })
        .expect(201);

      const appointmentId = createResponse.body.id;

      // Check slots after booking (should have one less)
      const bookedSlots = await request(app)
        .get(`/api/appointments/professional/${professionalId}/slots?date=${dateStr}`)
        .set(createAuthHeader(clientTokens.accessToken))
        .expect(200);

      expect(bookedSlots.body.length).toBe(initialSlotCount - 1);

      // Cancel appointment
      await request(app)
        .patch(`/api/appointments/${appointmentId}/status`)
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ status: AppointmentStatus.CANCELLED })
        .expect(200);

      // Check slots after cancellation (should be back to initial)
      const afterCancelSlots = await request(app)
        .get(`/api/appointments/professional/${professionalId}/slots?date=${dateStr}`)
        .set(createAuthHeader(clientTokens.accessToken))
        .expect(200);

      expect(afterCancelSlots.body.length).toBe(initialSlotCount);
    });
  });

  describe('Appointment Rescheduling Flow', () => {
    it('should allow client to reschedule appointment', async () => {
      const { professionalId, serviceId, clientTokens } = await setupBookingScenario();

      // Create appointment for Monday 10:00
      const nextMonday = new Date();
      nextMonday.setDate(nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7));
      nextMonday.setHours(10, 0, 0, 0);

      const createResponse = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ professionalId, serviceId, scheduledAt: nextMonday.toISOString() })
        .expect(201);

      const appointmentId = createResponse.body.id;

      // Reschedule to Monday 14:00
      const newTime = new Date(nextMonday);
      newTime.setHours(14, 0, 0, 0);

      const response = await request(app)
        .put(`/api/appointments/${appointmentId}`)
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ scheduledAt: newTime.toISOString() })
        .expect(200);

      expect(new Date(response.body.scheduledAt).getHours()).toBe(14);
    });

    it('should prevent rescheduling to an already booked slot', async () => {
      const { professionalId, serviceId, clientTokens } = await setupBookingScenario();

      // Create first appointment for Monday 10:00
      const nextMonday = new Date();
      nextMonday.setDate(nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7));
      nextMonday.setHours(10, 0, 0, 0);

      const createResponse1 = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ professionalId, serviceId, scheduledAt: nextMonday.toISOString() })
        .expect(201);

      const appointmentId1 = createResponse1.body.id;

      // Create second appointment for Monday 14:00
      const time2 = new Date(nextMonday);
      time2.setHours(14, 0, 0, 0);

      const createResponse2 = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ professionalId, serviceId, scheduledAt: time2.toISOString() })
        .expect(201);

      const appointmentId2 = createResponse2.body.id;

      // Try to reschedule appointment2 to 10:00 (conflict)
      await request(app)
        .put(`/api/appointments/${appointmentId2}`)
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ scheduledAt: nextMonday.toISOString() })
        .expect(409);
    });

    it('should prevent rescheduling to a time outside availability', async () => {
      const { professionalId, serviceId, clientTokens } = await setupBookingScenario();

      // Create appointment
      const nextMonday = new Date();
      nextMonday.setDate(nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7));
      nextMonday.setHours(10, 0, 0, 0);

      const createResponse = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ professionalId, serviceId, scheduledAt: nextMonday.toISOString() })
        .expect(201);

      const appointmentId = createResponse.body.id;

      // Try to reschedule to 20:00 (outside 9-18 availability)
      const outsideHours = new Date(nextMonday);
      outsideHours.setHours(20, 0, 0, 0);

      await request(app)
        .put(`/api/appointments/${appointmentId}`)
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ scheduledAt: outsideHours.toISOString() })
        .expect(400);
    });
  });

  describe('Conflict Prevention', () => {
    it('should prevent double booking same slot', async () => {
      const { professionalId, serviceId, clientTokens } = await setupBookingScenario();

      const nextMonday = new Date();
      nextMonday.setDate(nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7));
      nextMonday.setHours(10, 0, 0, 0);

      // First booking
      await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ professionalId, serviceId, scheduledAt: nextMonday.toISOString() })
        .expect(201);

      // Second booking same time (should fail)
      await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ professionalId, serviceId, scheduledAt: nextMonday.toISOString() })
        .expect(409);
    });

    it('should prevent booking outside professional availability', async () => {
      const { professionalId, serviceId, clientTokens } = await setupBookingScenario();

      // Try to book on Sunday (no availability)
      const nextSunday = new Date();
      nextSunday.setDate(nextSunday.getDate() + ((0 + 7 - nextSunday.getDay()) % 7));
      nextSunday.setHours(10, 0, 0, 0);

      await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ professionalId, serviceId, scheduledAt: nextSunday.toISOString() })
        .expect(400);
    });

    it('should prevent booking outside business hours', async () => {
      const { professionalId, serviceId, clientTokens } = await setupBookingScenario();

      // Try to book at 07:00 (before 09:00 start)
      const nextMonday = new Date();
      nextMonday.setDate(nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7));
      nextMonday.setHours(7, 0, 0, 0);

      await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ professionalId, serviceId, scheduledAt: nextMonday.toISOString() })
        .expect(400);
    });
  });

  describe('Authorization', () => {
    it('should not allow unauthenticated access to appointments', async () => {
      await request(app)
        .get('/api/appointments')
        .expect(401);
    });

    it('should not allow client to access another client\'s appointments', async () => {
      const { professionalId, serviceId, clientTokens } = await setupBookingScenario();

      // Create appointment
      const nextMonday = new Date();
      nextMonday.setDate(nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7));
      nextMonday.setHours(10, 0, 0, 0);

      const createResponse = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ professionalId, serviceId, scheduledAt: nextMonday.toISOString() })
        .expect(201);

      const appointmentId = createResponse.body.id;

      // Create another client
      const { tokens: otherClientTokens } = await registerUser(app, {
        email: 'other@test.com',
        password: 'Pass123!',
        name: 'Other Client',
      });

      // Other client tries to access appointment
      await request(app)
        .get(`/api/appointments/${appointmentId}`)
        .set(createAuthHeader(otherClientTokens.accessToken))
        .expect(403);
    });

    it('should not allow non-professional to confirm appointments', async () => {
      const { professionalId, serviceId, clientTokens } = await setupBookingScenario();

      const nextMonday = new Date();
      nextMonday.setDate(nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7));
      nextMonday.setHours(10, 0, 0, 0);

      const createResponse = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ professionalId, serviceId, scheduledAt: nextMonday.toISOString() })
        .expect(201);

      const appointmentId = createResponse.body.id;

      // Client tries to confirm (only professional/admin can)
      await request(app)
        .patch(`/api/appointments/${appointmentId}/status`)
        .set(createAuthHeader(clientTokens.accessToken))
        .send({ status: AppointmentStatus.CONFIRMED })
        .expect(403);
    });
  });
});