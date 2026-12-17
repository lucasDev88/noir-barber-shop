import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { Express } from 'express';
import { UserRole, AppointmentStatus } from '@domain/entities/user.entity';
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

beforeAll(async () => {
  const { prisma } = await import('../test-utils/test-db');
  const testPrismaClient = prisma || (await import('../test-utils/test-db')).getTestPrismaClient();
  if (!testPrismaClient) {
    throw new Error('Test database not initialized');
  }
  app = await createTestAppWithContainer(testPrismaClient);

  // Create test users and get tokens
  const adminResult = await registerUser(app, {
    email: 'admin@appointments.com',
    password: 'password123',
    name: 'Admin User',
    role: UserRole.ADMIN,
  });
  adminToken = adminResult.tokens.accessToken;

  const clientResult = await registerUser(app, {
    email: 'client@appointments.com',
    password: 'password123',
    name: 'Client User',
    role: UserRole.CLIENT,
  });
  clientToken = clientResult.tokens.accessToken;
  clientUserId = clientResult.user.id;

  const profResult = await registerUser(app, {
    email: 'prof@appointments.com',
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
}, 120000);

beforeEach(async () => {
  await cleanDatabase(testPrisma!);

  // Re-create users after cleanup
  const adminResult = await registerUser(app, {
    email: 'admin@appointments.com',
    password: 'password123',
    name: 'Admin User',
    role: UserRole.ADMIN,
  });
  adminToken = adminResult.tokens.accessToken;

  const clientResult = await registerUser(app, {
    email: 'client@appointments.com',
    password: 'password123',
    name: 'Client User',
    role: UserRole.CLIENT,
  });
  clientToken = clientResult.tokens.accessToken;
  clientUserId = clientResult.user.id;

  const profResult = await registerUser(app, {
    email: 'prof@appointments.com',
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
});

describe('Appointments Integration Tests', () => {
  // Helper to get a Monday date
  const getNextMonday = () => {
    const date = new Date();
    const day = date.getDay();
    const diff = (day === 0 ? 1 : 8) - day; // Next Monday
    date.setDate(date.getDate() + diff);
    date.setHours(0, 0, 0, 0);
    return date;
  };

  const formatDate = (date: Date) => date.toISOString().split('T')[0];

  describe('GET /api/appointments', () => {
    it('should return empty list when no appointments exist', async () => {
      const response = await request(app)
        .get('/api/appointments')
        .set(createAuthHeader(clientToken))
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(0);
    });

    it('should return appointments for authenticated user', async () => {
      // Create an appointment as client
      const monday = getNextMonday();
      const dateStr = formatDate(monday);

      await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientToken))
        .send({
          clientId: clientUserId,
          professionalId,
          serviceId,
          date: dateStr,
          time: '10:00',
          notes: 'Test appointment',
        })
        .expect(201);

      const response = await request(app)
        .get('/api/appointments')
        .set(createAuthHeader(clientToken))
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toHaveProperty('clientId', clientUserId);
    });

    it('should support filter by professionalId', async () => {
      const monday = getNextMonday();
      const dateStr = formatDate(monday);

      await request(app)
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

      const response = await request(app)
        .get(`/api/appointments?professionalId=${professionalId}`)
        .set(createAuthHeader(clientToken))
        .expect(200);

      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0].professionalId).toBe(professionalId);
    });

    it('should support filter by status', async () => {
      const monday = getNextMonday();
      const dateStr = formatDate(monday);

      await request(app)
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

      const response = await request(app)
        .get(`/api/appointments?status=${AppointmentStatus.SCHEDULED}`)
        .set(createAuthHeader(clientToken))
        .expect(200);

      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0].status).toBe(AppointmentStatus.SCHEDULED);
    });

    it('should support filter by date range', async () => {
      const monday = getNextMonday();
      const dateStr = formatDate(monday);

      await request(app)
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

      const nextWeek = new Date(monday);
      nextWeek.setDate(nextWeek.getDate() + 7);
      const dateFrom = formatDate(monday);
      const dateTo = formatDate(nextWeek);

      const response = await request(app)
        .get(`/api/appointments?dateFrom=${dateFrom}&dateTo=${dateTo}`)
        .set(createAuthHeader(clientToken))
        .expect(200);

      expect(response.body.length).toBeGreaterThan(0);
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get('/api/appointments')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/appointments/:id', () => {
    let appointmentId: string;

    beforeEach(async () => {
      const monday = getNextMonday();
      const dateStr = formatDate(monday);

      const response = await request(app)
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
      appointmentId = response.body.id;
    });

    it('should return appointment by id for owner', async () => {
      const response = await request(app)
        .get(`/api/appointments/${appointmentId}`)
        .set(createAuthHeader(clientToken))
        .expect(200);

      expect(response.body).toBeDefined();
      expect(response.body.id).toBe(appointmentId);
      expect(response.body.clientId).toBe(clientUserId);
    });

    it('should return 404 for non-existent appointment', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .get(`/api/appointments/${fakeId}`)
        .set(createAuthHeader(clientToken))
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get(`/api/appointments/${appointmentId}`)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/appointments', () => {
    const getValidAppointmentData = () => {
      const monday = getNextMonday();
      return {
        clientId: clientUserId,
        professionalId,
        serviceId,
        date: formatDate(monday),
        time: '10:00',
        notes: 'Test appointment',
      };
    };

    it('should create appointment successfully', async () => {
      const response = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientToken))
        .send(getValidAppointmentData())
        .expect(201);

      expect(response.body).toBeDefined();
      expect(response.body.clientId).toBe(clientUserId);
      expect(response.body.professionalId).toBe(professionalId);
      expect(response.body.serviceId).toBe(serviceId);
      expect(response.body.status).toBe(AppointmentStatus.SCHEDULED);
      expect(response.body.notes).toBe('Test appointment');
    });

    it('should create appointment without notes', async () => {
      const data = getValidAppointmentData();
      delete data.notes;

      const response = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientToken))
        .send(data)
        .expect(201);

      expect(response.body.notes).toBeUndefined();
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/appointments')
        .send(getValidAppointmentData())
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for missing required fields', async () => {
      const response = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientToken))
        .send({ clientId: clientUserId })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid date format', async () => {
      const response = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientToken))
        .send({ ...getValidAppointmentData(), date: 'invalid-date' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid time format', async () => {
      const response = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientToken))
        .send({ ...getValidAppointmentData(), time: '10:00 AM' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent professional', async () => {
      const fakeProfessionalId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientToken))
        .send({ ...getValidAppointmentData(), professionalId: fakeProfessionalId })
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent service', async () => {
      const fakeServiceId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientToken))
        .send({ ...getValidAppointmentData(), serviceId: fakeServiceId })
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 409 for time slot conflict', async () => {
      const data = getValidAppointmentData();

      // Create first appointment
      await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientToken))
        .send(data)
        .expect(201);

      // Try to create second appointment at same time
      const response = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientToken))
        .send(data)
        .expect(409);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for appointment outside professional availability', async () => {
      const response = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientToken))
        .send({ ...getValidAppointmentData(), time: '20:00' }) // Outside 09:00-18:00
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for appointment on day without availability', async () => {
      // Tuesday (dayOfWeek = 2) - no availability set up
      const tuesday = new Date(getNextMonday());
      tuesday.setDate(tuesday.getDate() + 1);
      const dateStr = formatDate(tuesday);

      const response = await request(app)
        .post('/api/appointments')
        .set(createAuthHeader(clientToken))
        .send({ ...getValidAppointmentData(), date: dateStr, time: '10:00' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('PUT /api/appointments/:id', () => {
    let appointmentId: string;

    beforeEach(async () => {
      const monday = getNextMonday();
      const dateStr = formatDate(monday);

      const response = await request(app)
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
      appointmentId = response.body.id;
    });

    it('should update appointment notes', async () => {
      const response = await request(app)
        .put(`/api/appointments/${appointmentId}`)
        .set(createAuthHeader(clientToken))
        .send({ notes: 'Updated notes' })
        .expect(200);

      expect(response.body.notes).toBe('Updated notes');
    });

    it('should reschedule appointment to new time', async () => {
      const monday = getNextMonday();
      const dateStr = formatDate(monday);

      const response = await request(app)
        .put(`/api/appointments/${appointmentId}`)
        .set(createAuthHeader(clientToken))
        .send({ date: dateStr, time: '11:00' })
        .expect(200);

      expect(response.body.time).toBe('11:00');
    });

    it('should confirm appointment', async () => {
      const response = await request(app)
        .put(`/api/appointments/${appointmentId}`)
        .set(createAuthHeader(clientToken))
        .send({ status: AppointmentStatus.CONFIRMED })
        .expect(200);

      expect(response.body.status).toBe(AppointmentStatus.CONFIRMED);
    });

    it('should complete appointment', async () => {
      // First confirm
      await request(app)
        .put(`/api/appointments/${appointmentId}`)
        .set(createAuthHeader(clientToken))
        .send({ status: AppointmentStatus.CONFIRMED })
        .expect(200);

      // Then complete
      const response = await request(app)
        .put(`/api/appointments/${appointmentId}`)
        .set(createAuthHeader(clientToken))
        .send({ status: AppointmentStatus.COMPLETED })
        .expect(200);

      expect(response.body.status).toBe(AppointmentStatus.COMPLETED);
    });

    it('should cancel appointment', async () => {
      const response = await request(app)
        .put(`/api/appointments/${appointmentId}`)
        .set(createAuthHeader(clientToken))
        .send({ status: AppointmentStatus.CANCELLED })
        .expect(200);

      expect(response.body.status).toBe(AppointmentStatus.CANCELLED);
    });

    it('should mark appointment as no-show', async () => {
      // First confirm
      await request(app)
        .put(`/api/appointments/${appointmentId}`)
        .set(createAuthHeader(clientToken))
        .send({ status: AppointmentStatus.CONFIRMED })
        .expect(200);

      const response = await request(app)
        .put(`/api/appointments/${appointmentId}`)
        .set(createAuthHeader(clientToken))
        .send({ status: AppointmentStatus.NO_SHOW })
        .expect(200);

      expect(response.body.status).toBe(AppointmentStatus.NO_SHOW);
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .put(`/api/appointments/${appointmentId}`)
        .send({ notes: 'Updated' })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent appointment', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .put(`/api/appointments/${fakeId}`)
        .set(createAuthHeader(clientToken))
        .send({ notes: 'Updated' })
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid status transition', async () => {
      // Try to complete without confirming first
      const response = await request(app)
        .put(`/api/appointments/${appointmentId}`)
        .set(createAuthHeader(clientToken))
        .send({ status: AppointmentStatus.COMPLETED })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 409 for reschedule to conflicting time', async () => {
      // Create another appointment at 11:00
      const monday = getNextMonday();
      const dateStr = formatDate(monday);

      await request(app)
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

      // Try to reschedule first appointment to 11:00
      const response = await request(app)
        .put(`/api/appointments/${appointmentId}`)
        .set(createAuthHeader(clientToken))
        .send({ date: dateStr, time: '11:00' })
        .expect(409);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('PATCH /api/appointments/:id/status', () => {
    let appointmentId: string;

    beforeEach(async () => {
      const monday = getNextMonday();
      const dateStr = formatDate(monday);

      const response = await request(app)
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
      appointmentId = response.body.id;
    });

    it('should update status to confirmed', async () => {
      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}/status`)
        .set(createAuthHeader(clientToken))
        .send({ status: AppointmentStatus.CONFIRMED })
        .expect(200);

      expect(response.body.status).toBe(AppointmentStatus.CONFIRMED);
    });

    it('should update status to completed', async () => {
      await request(app)
        .patch(`/api/appointments/${appointmentId}/status`)
        .set(createAuthHeader(clientToken))
        .send({ status: AppointmentStatus.CONFIRMED })
        .expect(200);

      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}/status`)
        .set(createAuthHeader(clientToken))
        .send({ status: AppointmentStatus.COMPLETED })
        .expect(200);

      expect(response.body.status).toBe(AppointmentStatus.COMPLETED);
    });

    it('should update status to cancelled', async () => {
      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}/status`)
        .set(createAuthHeader(clientToken))
        .send({ status: AppointmentStatus.CANCELLED })
        .expect(200);

      expect(response.body.status).toBe(AppointmentStatus.CANCELLED);
    });

    it('should update status to no-show', async () => {
      await request(app)
        .patch(`/api/appointments/${appointmentId}/status`)
        .set(createAuthHeader(clientToken))
        .send({ status: AppointmentStatus.CONFIRMED })
        .expect(200);

      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}/status`)
        .set(createAuthHeader(clientToken))
        .send({ status: AppointmentStatus.NO_SHOW })
        .expect(200);

      expect(response.body.status).toBe(AppointmentStatus.NO_SHOW);
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}/status`)
        .send({ status: AppointmentStatus.CONFIRMED })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid status', async () => {
      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}/status`)
        .set(createAuthHeader(clientToken))
        .send({ status: 'INVALID_STATUS' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent appointment', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .patch(`/api/appointments/${fakeId}/status`)
        .set(createAuthHeader(clientToken))
        .send({ status: AppointmentStatus.CONFIRMED })
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('DELETE /api/appointments/:id', () => {
    let appointmentId: string;

    beforeEach(async () => {
      const monday = getNextMonday();
      const dateStr = formatDate(monday);

      const response = await request(app)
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
      appointmentId = response.body.id;
    });

    it('should delete appointment successfully', async () => {
      await request(app)
        .delete(`/api/appointments/${appointmentId}`)
        .set(createAuthHeader(clientToken))
        .expect(204);

      // Verify it's deleted
      const response = await request(app)
        .get('/api/appointments')
        .set(createAuthHeader(clientToken))
        .expect(200);
      expect(response.body.find((a: any) => a.id === appointmentId)).toBeUndefined();
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .delete(`/api/appointments/${appointmentId}`)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent appointment', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .delete(`/api/appointments/${fakeId}`)
        .set(createAuthHeader(clientToken))
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/appointments/professional/:professionalId/slots', () => {
    it('should return available slots for professional on a date', async () => {
      const monday = getNextMonday();
      const dateStr = formatDate(monday);

      const response = await request(app)
        .get(`/api/appointments/professional/${professionalId}/slots?date=${dateStr}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toHaveProperty('time');
      expect(response.body[0]).toHaveProperty('available');
    });

    it('should show booked slots as unavailable', async () => {
      const monday = getNextMonday();
      const dateStr = formatDate(monday);

      // Book a slot at 10:00
      await request(app)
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

      const response = await request(app)
        .get(`/api/appointments/professional/${professionalId}/slots?date=${dateStr}`)
        .expect(200);

      const slot10 = response.body.find((s: any) => s.time === '10:00');
      expect(slot10).toBeDefined();
      expect(slot10.available).toBe(false);
    });

    it('should show cancelled slots as available', async () => {
      const monday = getNextMonday();
      const dateStr = formatDate(monday);

      // Book a slot at 10:00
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

      // Cancel it
      await request(app)
        .put(`/api/appointments/${apptResponse.body.id}`)
        .set(createAuthHeader(clientToken))
        .send({ status: AppointmentStatus.CANCELLED })
        .expect(200);

      const response = await request(app)
        .get(`/api/appointments/professional/${professionalId}/slots?date=${dateStr}`)
        .expect(200);

      const slot10 = response.body.find((s: any) => s.time === '10:00');
      expect(slot10).toBeDefined();
      expect(slot10.available).toBe(true);
    });

    it('should return 400 for missing date parameter', async () => {
      const response = await request(app)
        .get(`/api/appointments/professional/${professionalId}/slots`)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent professional', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const monday = getNextMonday();
      const dateStr = formatDate(monday);

      const response = await request(app)
        .get(`/api/appointments/professional/${fakeId}/slots?date=${dateStr}`)
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should return empty array for day without availability', async () => {
      // Tuesday (dayOfWeek = 2) - no availability
      const tuesday = new Date(getNextMonday());
      tuesday.setDate(tuesday.getDate() + 1);
      const dateStr = formatDate(tuesday);

      const response = await request(app)
        .get(`/api/appointments/professional/${professionalId}/slots?date=${dateStr}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(0);
    });
  });
});