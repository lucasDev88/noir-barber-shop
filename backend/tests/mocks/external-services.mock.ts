/**
 * External Services Mocks for Unit Tests
 *
 * Provides mock implementations for external service integrations:
 * - Stripe (payments)
 * - Mercado Pago (payments)
 * - Email Service (notifications)
 * - File Storage (uploads)
 *
 * These mocks allow testing payment flows, webhooks, and notifications
 * without making real API calls.
 *
 * @example
 * ```typescript
 * import { createExternalServiceMocks } from '@/tests/mocks/external-services.mock';
 *
 * const mocks = createExternalServiceMocks();
 *
 * // Configure Stripe payment intent
 * mocks.stripe.paymentIntents.create.mockResolvedValue({
 *   id: 'pi_mock123',
 *   status: 'succeeded',
 *   client_secret: 'pi_mock123_secret_mock'
 * });
 * ```
 */

import { vi, Mocked } from 'vitest';
import Stripe from 'stripe';

// ============================================
// Stripe Mock
// ============================================

export interface StripeMock {
  paymentIntents: {
    create: ReturnType<typeof vi.fn>;
    retrieve: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    confirm: ReturnType<typeof vi.fn>;
    cancel: ReturnType<typeof vi.fn>;
    list: ReturnType<typeof vi.fn>;
  };
  refunds: {
    create: ReturnType<typeof vi.fn>;
    retrieve: ReturnType<typeof vi.fn>;
    list: ReturnType<typeof vi.fn>;
  };
  webhooks: {
    constructEvent: ReturnType<typeof vi.fn>;
  };
  customers: {
    create: ReturnType<typeof vi.fn>;
    retrieve: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
    list: ReturnType<typeof vi.fn>;
  };
  paymentMethods: {
    attach: ReturnType<typeof vi.fn>;
    detach: ReturnType<typeof vi.fn>;
    list: ReturnType<typeof vi.fn>;
  };
}

/**
 * Creates a fully mocked Stripe client
 */
export function createStripeMock(): StripeMock {
  return {
    paymentIntents: {
      create: vi.fn(),
      retrieve: vi.fn(),
      update: vi.fn(),
      confirm: vi.fn(),
      cancel: vi.fn(),
      list: vi.fn(),
    },
    refunds: {
      create: vi.fn(),
      retrieve: vi.fn(),
      list: vi.fn(),
    },
    webhooks: {
      constructEvent: vi.fn(),
    },
    customers: {
      create: vi.fn(),
      retrieve: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      list: vi.fn(),
    },
    paymentMethods: {
      attach: vi.fn(),
      detach: vi.fn(),
      list: vi.fn(),
    },
  };
}

/**
 * Creates Stripe mock with default successful responses
 */
export function createStripeMockWithDefaults(): StripeMock {
  const mock = createStripeMock();

  // Payment Intent defaults
  mock.paymentIntents.create.mockResolvedValue({
    id: 'pi_mock_' + Date.now(),
    object: 'payment_intent',
    amount: 5000,
    currency: 'brl',
    status: 'requires_payment_method',
    client_secret: 'pi_mock_secret_' + Date.now(),
    confirmation_method: 'automatic',
    created: Math.floor(Date.now() / 1000),
    livemode: false,
    metadata: {},
  });

  mock.paymentIntents.retrieve.mockResolvedValue({
    id: 'pi_mock_123',
    object: 'payment_intent',
    amount: 5000,
    currency: 'brl',
    status: 'succeeded',
    client_secret: 'pi_mock_secret_123',
    confirmation_method: 'automatic',
    created: Math.floor(Date.now() / 1000),
    livemode: false,
    metadata: {},
  });

  mock.paymentIntents.confirm.mockResolvedValue({
    id: 'pi_mock_123',
    object: 'payment_intent',
    amount: 5000,
    currency: 'brl',
    status: 'succeeded',
    client_secret: 'pi_mock_secret_123',
    confirmation_method: 'automatic',
    created: Math.floor(Date.now() / 1000),
    livemode: false,
    metadata: {},
  });

  mock.paymentIntents.cancel.mockResolvedValue({
    id: 'pi_mock_123',
    object: 'payment_intent',
    amount: 5000,
    currency: 'brl',
    status: 'canceled',
    client_secret: 'pi_mock_secret_123',
    confirmation_method: 'automatic',
    created: Math.floor(Date.now() / 1000),
    livemode: false,
    metadata: {},
  });

  // Refund defaults
  mock.refunds.create.mockResolvedValue({
    id: 're_mock_' + Date.now(),
    object: 'refund',
    amount: 5000,
    currency: 'brl',
    status: 'succeeded',
    payment_intent: 'pi_mock_123',
    created: Math.floor(Date.now() / 1000),
    metadata: {},
  });

  // Webhook defaults
  mock.webhooks.constructEvent.mockImplementation((payload: string | Buffer, sig: string, secret: string) => {
    // Return a mock event for testing
    return {
      id: 'evt_mock_' + Date.now(),
      type: 'payment_intent.succeeded',
      data: {
        object: {
          id: 'pi_mock_123',
          status: 'succeeded',
          amount: 5000,
          currency: 'brl',
          metadata: { appointmentId: 'appt_mock_123' },
        },
      },
      created: Math.floor(Date.now() / 1000),
      livemode: false,
    } as Stripe.Event;
  });

  // Customer defaults
  mock.customers.create.mockResolvedValue({
    id: 'cus_mock_' + Date.now(),
    object: 'customer',
    email: 'test@example.com',
    name: 'Test Customer',
    created: Math.floor(Date.now() / 1000),
    livemode: false,
    metadata: {},
  });

  return mock;
}

// ============================================
// Mercado Pago Mock
// ============================================

export interface MercadoPagoMock {
  payment: {
    create: ReturnType<typeof vi.fn>;
    get: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    search: ReturnType<typeof vi.fn>;
  };
  refund: {
    create: ReturnType<typeof vi.fn>;
    get: ReturnType<typeof vi.fn>;
  };
  webhook: {
    verifySignature: ReturnType<typeof vi.fn>;
  };
  preference: {
    create: ReturnType<typeof vi.fn>;
    get: ReturnType<typeof vi.fn>;
  };
}

/**
 * Creates a fully mocked Mercado Pago client
 */
export function createMercadoPagoMock(): MercadoPagoMock {
  return {
    payment: {
      create: vi.fn(),
      get: vi.fn(),
      update: vi.fn(),
      search: vi.fn(),
    },
    refund: {
      create: vi.fn(),
      get: vi.fn(),
    },
    webhook: {
      verifySignature: vi.fn(),
    },
    preference: {
      create: vi.fn(),
      get: vi.fn(),
    },
  };
}

/**
 * Creates Mercado Pago mock with default successful responses
 */
export function createMercadoPagoMockWithDefaults(): MercadoPagoMock {
  const mock = createMercadoPagoMock();

  // Payment defaults
  mock.payment.create.mockResolvedValue({
    id: 'mp_mock_' + Date.now(),
    status: 'pending',
    status_detail: 'pending_waiting_payment',
    transaction_amount: 50.00,
    currency_id: 'BRL',
    description: 'Barbearia - Corte de Cabelo',
    external_reference: 'appt_mock_123',
    payment_method_id: 'pix',
    payment_type_id: 'ticket',
    date_created: new Date().toISOString(),
    date_approved: null,
    date_last_updated: new Date().toISOString(),
    metadata: {},
  });

  mock.payment.get.mockResolvedValue({
    id: 'mp_mock_123',
    status: 'approved',
    status_detail: 'accredited',
    transaction_amount: 50.00,
    currency_id: 'BRL',
    description: 'Barbearia - Corte de Cabelo',
    external_reference: 'appt_mock_123',
    payment_method_id: 'pix',
    payment_type_id: 'ticket',
    date_created: new Date().toISOString(),
    date_approved: new Date().toISOString(),
    date_last_updated: new Date().toISOString(),
    metadata: {},
  });

  mock.payment.update.mockResolvedValue({
    id: 'mp_mock_123',
    status: 'approved',
    status_detail: 'accredited',
    transaction_amount: 50.00,
    currency_id: 'BRL',
    description: 'Barbearia - Corte de Cabelo',
    external_reference: 'appt_mock_123',
    payment_method_id: 'pix',
    payment_type_id: 'ticket',
    date_created: new Date().toISOString(),
    date_approved: new Date().toISOString(),
    date_last_updated: new Date().toISOString(),
    metadata: {},
  });

  // Refund defaults
  mock.refund.create.mockResolvedValue({
    id: 'ref_mock_' + Date.now(),
    payment_id: 'mp_mock_123',
    amount: 50.00,
    status: 'approved',
    source: {
      id: 'mp_mock_123',
      type: 'payment',
    },
    date_created: new Date().toISOString(),
    metadata: {},
  });

  // Webhook verification
  mock.webhook.verifySignature.mockImplementation((payload: string, signature: string, secret: string) => {
    // Simple mock verification - in reality would use HMAC
    return true;
  });

  // Preference defaults
  mock.preference.create.mockResolvedValue({
    id: 'pref_mock_' + Date.now(),
    init_point: 'https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=pref_mock_123',
    sandbox_init_point: 'https://sandbox.mercadopago.com.br/checkout/v1/redirect?pref_id=pref_mock_123',
    items: [
      {
        id: 'appt_mock_123',
        title: 'Barbearia - Corte de Cabelo',
        quantity: 1,
        unit_price: 50.00,
        currency_id: 'BRL',
      },
    ],
  });

  return mock;
}

// ============================================
// Email Service Mock
// ============================================

export interface EmailServiceMock {
  send: ReturnType<typeof vi.fn>;
  sendTemplate: ReturnType<typeof vi.fn>;
  sendBulk: ReturnType<typeof vi.fn>;
  verifyConnection: ReturnType<typeof vi.fn>;
}

export interface EmailTemplateData {
  to: string | string[];
  subject: string;
  template: string;
  data: Record<string, any>;
}

/**
 * Creates a fully mocked email service
 */
export function createEmailServiceMock(): EmailServiceMock {
  return {
    send: vi.fn(),
    sendTemplate: vi.fn(),
    sendBulk: vi.fn(),
    verifyConnection: vi.fn(),
  };
}

/**
 * Creates email service mock with default successful responses
 */
export function createEmailServiceMockWithDefaults(): EmailServiceMock {
  const mock = createEmailServiceMock();

  mock.send.mockResolvedValue({
    messageId: 'msg_mock_' + Date.now(),
    accepted: ['test@example.com'],
    rejected: [],
    response: '250 OK',
  });

  mock.sendTemplate.mockResolvedValue({
    messageId: 'msg_mock_' + Date.now(),
    accepted: ['test@example.com'],
    rejected: [],
    response: '250 OK',
  });

  mock.sendBulk.mockResolvedValue({
    messageId: 'msg_mock_' + Date.now(),
    accepted: ['test1@example.com', 'test2@example.com'],
    rejected: [],
    response: '250 OK',
  });

  mock.verifyConnection.mockResolvedValue(true);

  return mock;
}

// ============================================
// File Storage Mock
// ============================================

export interface FileStorageMock {
  upload: ReturnType<typeof vi.fn>;
  download: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
  getSignedUrl: ReturnType<typeof vi.fn>;
  list: ReturnType<typeof vi.fn>;
}

export interface UploadedFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

/**
 * Creates a fully mocked file storage service (S3-compatible)
 */
export function createFileStorageMock(): FileStorageMock {
  return {
    upload: vi.fn(),
    download: vi.fn(),
    delete: vi.fn(),
    getSignedUrl: vi.fn(),
    list: vi.fn(),
  };
}

/**
 * Creates file storage mock with default successful responses
 */
export function createFileStorageMockWithDefaults(): FileStorageMock {
  const mock = createFileStorageMock();

  mock.upload.mockResolvedValue({
    key: 'uploads/test_' + Date.now() + '.jpg',
    url: 'https://bucket.s3.amazonaws.com/uploads/test_' + Date.now() + '.jpg',
    size: 1024,
    mimetype: 'image/jpeg',
  });

  mock.download.mockResolvedValue(Buffer.from('mock file content'));

  mock.delete.mockResolvedValue({ deleted: true });

  mock.getSignedUrl.mockResolvedValue('https://bucket.s3.amazonaws.com/signed-url-mock');

  mock.list.mockResolvedValue([
    { key: 'uploads/file1.jpg', size: 1024, lastModified: new Date() },
    { key: 'uploads/file2.png', size: 2048, lastModified: new Date() },
  ]);

  return mock;
}

// ============================================
// Combined External Services Mock
// ============================================

export interface AllExternalServiceMocks {
  stripe: StripeMock;
  mercadoPago: MercadoPagoMock;
  email: EmailServiceMock;
  fileStorage: FileStorageMock;
}

/**
 * Creates all external service mocks at once
 */
export function createExternalServiceMocks(): AllExternalServiceMocks {
  return {
    stripe: createStripeMock(),
    mercadoPago: createMercadoPagoMock(),
    email: createEmailServiceMock(),
    fileStorage: createFileStorageMock(),
  };
}

/**
 * Creates all external service mocks with default successful responses
 */
export function createExternalServiceMocksWithDefaults(): AllExternalServiceMocks {
  return {
    stripe: createStripeMockWithDefaults(),
    mercadoPago: createMercadoPagoMockWithDefaults(),
    email: createEmailServiceMockWithDefaults(),
    fileStorage: createFileStorageMockWithDefaults(),
  };
}

/**
 * Resets all external service mocks
 */
export function resetExternalServiceMocks(mocks: AllExternalServiceMocks): void {
  Object.values(mocks).forEach((service) => {
    Object.values(service).forEach((method) => {
      if (vi.isMockFunction(method)) {
        method.mockReset();
      }
    });
  });
}

/**
 * Helper to simulate Stripe webhook events
 */
export function createStripeWebhookEvent(
  type: Stripe.Event.Type,
  data: any,
  overrides: Partial<Stripe.Event> = {}
): Stripe.Event {
  return {
    id: 'evt_mock_' + Date.now(),
    object: 'event',
    api_version: '2023-10-16',
    created: Math.floor(Date.now() / 1000),
    data: { object: data },
    livemode: false,
    pending_webhooks: 0,
    request: { id: 'req_mock', idempotency_key: null },
    type,
    ...overrides,
  } as Stripe.Event;
}

/**
 * Helper to simulate Mercado Pago webhook notifications
 */
export function createMercadoPagoWebhookNotification(
  type: 'payment' | 'refund' | 'preference',
  data: any
): any {
  return {
    action: type + '.created',
    api_version: 'v1',
    data: { id: data.id },
    date_created: new Date().toISOString(),
    id: 'notif_mock_' + Date.now(),
    live_mode: false,
    type,
    user_id: 'user_mock_123',
  };
}