import request, { Test, Response } from 'supertest';
import { Express } from 'express';

export interface ApiResponse<T = any> {
  status: number;
  body: T;
  headers: any;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Wrapper for making typed requests
export class TestApiClient {
  private app: Express;
  private defaultHeaders: Record<string, string> = {};

  constructor(app: Express) {
    this.app = app;
  }

  setAuthToken(token: string): this {
    this.defaultHeaders['Authorization'] = `Bearer ${token}`;
    return this;
  }

  setHeader(key: string, value: string): this {
    this.defaultHeaders[key] = value;
    return this;
  }

  clearAuth(): this {
    delete this.defaultHeaders['Authorization'];
    return this;
  }

  private async makeRequest(
    method: 'get' | 'post' | 'put' | 'patch' | 'delete',
    url: string,
    data?: any,
    expectedStatus?: number
  ): Promise<ApiResponse> {
    let req = request(this.app)[method](url);

    Object.entries(this.defaultHeaders).forEach(([key, value]) => {
      req = req.set(key, value);
    });

    if (data !== undefined) {
      req = req.send(data);
    }

    const response = await req;

    if (expectedStatus !== undefined && response.status !== expectedStatus) {
      throw new Error(
        `Expected status ${expectedStatus} but got ${response.status} for ${method.toUpperCase()} ${url}\n` +
        `Response: ${JSON.stringify(response.body, null, 2)}`
      );
    }

    return {
      status: response.status,
      body: response.body,
      headers: response.headers,
    };
  }

  async get<T = any>(url: string, expectedStatus?: number): Promise<ApiResponse<T>> {
    return this.makeRequest('get', url, undefined, expectedStatus);
  }

  async post<T = any>(url: string, data?: any, expectedStatus?: number): Promise<ApiResponse<T>> {
    return this.makeRequest('post', url, data, expectedStatus);
  }

  async put<T = any>(url: string, data?: any, expectedStatus?: number): Promise<ApiResponse<T>> {
    return this.makeRequest('put', url, data, expectedStatus);
  }

  async patch<T = any>(url: string, data?: any, expectedStatus?: number): Promise<ApiResponse<T>> {
    return this.makeRequest('patch', url, data, expectedStatus);
  }

  async delete<T = any>(url: string, expectedStatus?: number): Promise<ApiResponse<T>> {
    return this.makeRequest('delete', url, undefined, expectedStatus);
  }

  // Convenience methods with assertions
  async getOk<T = any>(url: string): Promise<ApiResponse<T>> {
    return this.get<T>(url, 200);
  }

  async getNotFound(url: string): Promise<ApiResponse> {
    return this.get(url, 404);
  }

  async postCreated<T = any>(url: string, data?: any): Promise<ApiResponse<T>> {
    return this.post<T>(url, data, 201);
  }

  async postBadRequest(url: string, data?: any): Promise<ApiResponse> {
    return this.post(url, data, 400);
  }

  async postUnauthorized(url: string, data?: any): Promise<ApiResponse> {
    return this.post(url, data, 401);
  }

  async postForbidden(url: string, data?: any): Promise<ApiResponse> {
    return this.post(url, data, 403);
  }

  async postConflict(url: string, data?: any): Promise<ApiResponse> {
    return this.post(url, data, 409);
  }

  async putOk<T = any>(url: string, data?: any): Promise<ApiResponse<T>> {
    return this.put<T>(url, data, 200);
  }

  async putNotFound(url: string, data?: any): Promise<ApiResponse> {
    return this.put(url, data, 404);
  }

  async patchOk<T = any>(url: string, data?: any): Promise<ApiResponse<T>> {
    return this.patch<T>(url, data, 200);
  }

  async deleteNoContent(url: string): Promise<ApiResponse> {
    return this.delete(url, 204);
  }

  async deleteNotFound(url: string): Promise<ApiResponse> {
    return this.delete(url, 404);
  }
}

// Create a test client for an app
export function createTestClient(app: Express): TestApiClient {
  return new TestApiClient(app);
}

// Assertion helpers
export const expectResponse = {
  toHaveStatus: (response: ApiResponse, status: number) => {
    if (response.status !== status) {
      throw new Error(`Expected status ${status}, got ${response.status}`);
    }
  },

  toHaveProperty: <T>(response: ApiResponse<T>, path: string, expectedValue?: any) => {
    const value = path.split('.').reduce((obj: any, key) => obj?.[key], response.body);
    if (value === undefined) {
      throw new Error(`Response body does not have property '${path}'`);
    }
    if (expectedValue !== undefined && value !== expectedValue) {
      throw new Error(`Property '${path}' expected ${expectedValue}, got ${value}`);
    }
    return value;
  },

  toBeArray: (response: ApiResponse, minLength = 0) => {
    if (!Array.isArray(response.body)) {
      throw new Error('Response body is not an array');
    }
    if (response.body.length < minLength) {
      throw new Error(`Array length ${response.body.length} is less than ${minLength}`);
    }
    return response.body;
  },

  toBePaginated: <T>(response: ApiResponse<PaginatedResponse<T>>) => {
    expectResponse.toHaveProperty(response, 'data');
    expectResponse.toHaveProperty(response, 'meta.page');
    expectResponse.toHaveProperty(response, 'meta.limit');
    expectResponse.toHaveProperty(response, 'meta.total');
    expectResponse.toHaveProperty(response, 'meta.totalPages');
    expectResponse.toBeArray(response, 0);
    return response.body;
  },

  toHaveError: (response: ApiResponse, expectedMessage?: string) => {
    expectResponse.toHaveProperty(response, 'error');
    if (expectedMessage) {
      const error = expectResponse.toHaveProperty(response, 'error');
      if (!error.includes(expectedMessage)) {
        throw new Error(`Error message "${error}" does not include "${expectedMessage}"`);
      }
    }
    return expectResponse.toHaveProperty(response, 'error');
  },

  toHaveValidationErrors: (response: ApiResponse, field?: string) => {
    expectResponse.toHaveStatus(response, 400);
    expectResponse.toHaveProperty(response, 'error');
    if (field) {
      expectResponse.toHaveProperty(response, 'details');
      const details = response.body.details;
      if (!details || !details.some((d: any) => d.path?.includes(field))) {
        throw new Error(`Validation error for field '${field}' not found`);
      }
    }
  },
};

// Test data builders for common API requests
export const requestBuilders = {
  register: (overrides: any = {}) => ({
    email: `user-${Date.now()}@test.com`,
    password: 'password123',
    name: 'Test User',
    phone: '+1234567890',
    ...overrides,
  }),

  login: (overrides: any = {}) => ({
    email: 'test@test.com',
    password: 'password123',
    ...overrides,
  }),

  service: (overrides: any = {}) => ({
    name: 'Test Service',
    description: 'Test service description',
    durationMinutes: 30,
    price: 50.00,
    ...overrides,
  }),

  professional: (overrides: any = {}) => ({
    bio: 'Test professional bio',
    specialties: ['Haircut', 'Beard'],
    ...overrides,
  }),

  appointment: (overrides: any = {}) => ({
    professionalId: 'prof-id',
    serviceId: 'service-id',
    scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    notes: 'Test appointment',
    ...overrides,
  }),

  availability: (overrides: any = {}) => ({
    dayOfWeek: 1,
    startTime: '09:00',
    endTime: '18:00',
    ...overrides,
  }),
};

// Async retry helper for flaky operations
export async function retry<T>(
  fn: () => Promise<T>,
  options: { retries?: number; delay?: number; backoff?: number } = {}
): Promise<T> {
  const { retries = 3, delay = 100, backoff = 2 } = options;
  let lastError: Error;

  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      if (i < retries) {
        await new Promise(resolve => setTimeout(resolve, delay * Math.pow(backoff, i)));
      }
    }
  }

  throw lastError!;
}

// Wait for condition helper
export async function waitFor(
  condition: () => boolean | Promise<boolean>,
  options: { timeout?: number; interval?: number } = {}
): Promise<void> {
  const { timeout = 5000, interval = 100 } = options;
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    if (await condition()) {
      return;
    }
    await new Promise(resolve => setTimeout(resolve, interval));
  }

  throw new Error(`Condition not met within ${timeout}ms`);
}