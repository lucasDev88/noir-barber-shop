import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { User, UserRole } from '@domain/entities/user.entity';
import { AuthUseCases, RegisterDTO, LoginDTO, AuthTokens } from '@application/use-cases/auth.use-cases';
import { AuthController } from '@presentation/controllers/auth.controller';
import { UserRepository } from '@domain/repositories/user.repository';
import { sign, verify } from 'jsonwebtoken';

// Mock UserRepository
const createMockUserRepository = () => ({
  findByEmail: vi.fn(),
  findById: vi.fn(),
  save: vi.fn(),
  findAll: vi.fn(),
  delete: vi.fn(),
});

describe('AuthUseCases', () => {
  let authUseCases: AuthUseCases;
  let mockUserRepository: ReturnType<typeof createMockUserRepository>;

  beforeEach(() => {
    // Reset environment variables for consistent tests BEFORE creating AuthUseCases
    // Must be at least 32 chars due to validation in AuthUseCases.getRequiredEnv
    vi.stubEnv('JWT_SECRET', 'test-jwt-secret-key-that-is-at-least-32-chars-long');
    vi.stubEnv('JWT_REFRESH_SECRET', 'test-jwt-refresh-secret-key-at-least-32-chars');
    vi.stubEnv('JWT_EXPIRES_IN', '1h');
    vi.stubEnv('JWT_REFRESH_EXPIRES_IN', '7d');

    mockUserRepository = createMockUserRepository();
    authUseCases = new AuthUseCases(mockUserRepository as unknown as UserRepository);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  describe('register', () => {
    const validRegisterDTO: RegisterDTO = {
      email: 'test@example.com',
      password: 'password123',
      name: 'Test User',
      phone: '+1234567890',
      role: UserRole.CLIENT,
    };

    it('should register a new user successfully', async () => {
      const mockUser = User.create({
        email: validRegisterDTO.email,
        passwordHash: 'hashed-password',
        name: validRegisterDTO.name,
        phone: validRegisterDTO.phone,
        role: validRegisterDTO.role,
      });

      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.save.mockResolvedValue(mockUser);

      const result = await authUseCases.register(validRegisterDTO);

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('tokens');
      expect(result.user.email).toBe(validRegisterDTO.email);
      expect(result.user.name).toBe(validRegisterDTO.name);
      expect(result.tokens).toHaveProperty('accessToken');
      expect(result.tokens).toHaveProperty('refreshToken');
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(validRegisterDTO.email);
      expect(mockUserRepository.save).toHaveBeenCalled();
    });

    it('should throw error when email already exists', async () => {
      const existingUser = User.create({
        email: validRegisterDTO.email,
        passwordHash: 'hashed-password',
        name: 'Existing User',
        role: UserRole.CLIENT,
      });

      mockUserRepository.findByEmail.mockResolvedValue(existingUser);

      await expect(authUseCases.register(validRegisterDTO)).rejects.toThrow('Email already registered');
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(validRegisterDTO.email);
      expect(mockUserRepository.save).not.toHaveBeenCalled();
    });

    it('should use default role CLIENT when not provided', async () => {
      const dtoWithoutRole = { ...validRegisterDTO };
      delete dtoWithoutRole.role;

      const mockUser = User.create({
        email: dtoWithoutRole.email,
        passwordHash: 'hashed-password',
        name: dtoWithoutRole.name,
        phone: dtoWithoutRole.phone,
        role: UserRole.CLIENT,
      });

      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.save.mockResolvedValue(mockUser);

      const result = await authUseCases.register(dtoWithoutRole);

      expect(result.user.role).toBe(UserRole.CLIENT);
    });

    it('should hash password before saving', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.save.mockImplementation(async (user) => user);

      await authUseCases.register(validRegisterDTO);

      const savedUser = mockUserRepository.save.mock.calls[0][0];
      expect(savedUser.passwordHash).not.toBe(validRegisterDTO.password);
      expect(savedUser.passwordHash).toBeDefined();
    });
  });

  describe('login', () => {
    const validLoginDTO: LoginDTO = {
      email: 'test@example.com',
      password: 'password123',
    };

    it('should login successfully with valid credentials', async () => {
      const bcrypt = await import('bcryptjs');
      const passwordHash = await bcrypt.hash('password123', 12);

      const mockUser = User.create({
        email: validLoginDTO.email,
        passwordHash,
        name: 'Test User',
        role: UserRole.CLIENT,
      });

      mockUserRepository.findByEmail.mockResolvedValue(mockUser);

      const result = await authUseCases.login(validLoginDTO);

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('tokens');
      expect(result.user.email).toBe(validLoginDTO.email);
      expect(result.tokens).toHaveProperty('accessToken');
      expect(result.tokens).toHaveProperty('refreshToken');
    });

    it('should throw error when user not found', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);

      await expect(authUseCases.login(validLoginDTO)).rejects.toThrow('Invalid credentials');
    });

    it('should throw error when password is incorrect', async () => {
      const bcrypt = await import('bcryptjs');
      const passwordHash = await bcrypt.hash('wrong-password', 12);

      const mockUser = User.create({
        email: validLoginDTO.email,
        passwordHash,
        name: 'Test User',
        role: UserRole.CLIENT,
      });

      mockUserRepository.findByEmail.mockResolvedValue(mockUser);

      await expect(authUseCases.login(validLoginDTO)).rejects.toThrow('Invalid credentials');
    });
  });

  describe('refreshToken', () => {
    it('should generate new tokens with valid refresh token', async () => {
      const mockUser = User.create({
        email: 'test@example.com',
        passwordHash: 'hashed-password',
        name: 'Test User',
        role: UserRole.CLIENT,
      });

      const refreshToken = sign(
        { sub: mockUser.id, email: mockUser.email, role: mockUser.role },
        'test-jwt-refresh-secret-key-at-least-32-chars',
        { expiresIn: '7d' }
      );

      mockUserRepository.findById.mockResolvedValue(mockUser);

      const result = await authUseCases.refreshToken(refreshToken);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(mockUserRepository.findById).toHaveBeenCalledWith(mockUser.id);
    });

    it('should throw error for invalid refresh token', async () => {
      await expect(authUseCases.refreshToken('invalid-token')).rejects.toThrow('Invalid refresh token');
    });

    it('should throw error when user not found from token', async () => {
      // Create a user to get a valid ID format, then sign token with that ID
      // but mock findById to return null (user deleted after token issued)
      const mockUser = User.create({
        email: 'test@example.com',
        passwordHash: 'hashed-password',
        name: 'Test User',
        role: UserRole.CLIENT,
      });

      const refreshToken = sign(
        { sub: mockUser.id, email: mockUser.email, role: mockUser.role },
        'test-jwt-refresh-secret-key-at-least-32-chars',
        { expiresIn: '7d' }
      );

      mockUserRepository.findById.mockResolvedValue(null);

      await expect(authUseCases.refreshToken(refreshToken)).rejects.toThrow('User not found');
    });
  });

  describe('validateToken', () => {
    it('should return payload for valid token', async () => {
      const payload = { sub: 'user-id', email: 'test@example.com', role: UserRole.CLIENT };
      const token = sign(payload, 'test-jwt-secret-key-that-is-at-least-32-chars-long', { expiresIn: '1h' });

      const result = await authUseCases.validateToken(token);

      expect(result.sub).toBe(payload.sub);
      expect(result.email).toBe(payload.email);
      expect(result.role).toBe(payload.role);
    });

    it('should throw error for invalid token', () => {
      expect(() => authUseCases.validateToken('invalid-token')).toThrow('Invalid token');
    });

    it('should throw error for expired token', () => {
      const token = sign(
        { sub: 'user-id', email: 'test@example.com', role: UserRole.CLIENT },
        'test-jwt-secret-key-that-is-at-least-32-chars-long',
        { expiresIn: '-1s' }
      );

      expect(() => authUseCases.validateToken(token)).toThrow('Invalid token');
    });
  });

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      const bcrypt = await import('bcryptjs');
      const passwordHash = await bcrypt.hash('current-password', 12);

      const mockUser = User.create({
        email: 'test@example.com',
        passwordHash,
        name: 'Test User',
        role: UserRole.CLIENT,
      });

      mockUserRepository.findById.mockResolvedValue(mockUser);
      mockUserRepository.save.mockResolvedValue(mockUser);

      await authUseCases.changePassword(mockUser.id, 'current-password', 'new-password-123');

      expect(mockUserRepository.findById).toHaveBeenCalledWith(mockUser.id);
      expect(mockUserRepository.save).toHaveBeenCalled();
    });

    it('should throw error when user not found', async () => {
      mockUserRepository.findById.mockResolvedValue(null);

      await expect(authUseCases.changePassword('non-existent-id', 'current', 'new')).rejects.toThrow('User not found');
    });

    it('should throw error when current password is incorrect', async () => {
      const bcrypt = await import('bcryptjs');
      const passwordHash = await bcrypt.hash('current-password', 12);

      const mockUser = User.create({
        email: 'test@example.com',
        passwordHash,
        name: 'Test User',
        role: UserRole.CLIENT,
      });

      mockUserRepository.findById.mockResolvedValue(mockUser);

      await expect(authUseCases.changePassword(mockUser.id, 'wrong-password', 'new-password')).rejects.toThrow('Current password is incorrect');
    });
  });

  describe('generateTokens', () => {
    it('should generate access and refresh tokens with correct payload', async () => {
      const mockUser = User.create({
        email: 'test@example.com',
        passwordHash: 'hashed-password',
        name: 'Test User',
        role: UserRole.PROFESSIONAL,
      });

      const tokens = (authUseCases as any).generateTokens(mockUser);

      expect(tokens).toHaveProperty('accessToken');
      expect(tokens).toHaveProperty('refreshToken');
      expect(typeof tokens.accessToken).toBe('string');
      expect(typeof tokens.refreshToken).toBe('string');
      expect(tokens.accessToken.length).toBeGreaterThan(0);
      expect(tokens.refreshToken.length).toBeGreaterThan(0);
    });
  });
});

describe('AuthController', () => {
  let authController: AuthController;
  let mockAuthUseCases: {
    register: ReturnType<typeof vi.fn>;
    login: ReturnType<typeof vi.fn>;
    refreshToken: ReturnType<typeof vi.fn>;
    validateToken: ReturnType<typeof vi.fn>;
    changePassword: ReturnType<typeof vi.fn>;
  };
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockAuthUseCases = {
      register: vi.fn(),
      login: vi.fn(),
      refreshToken: vi.fn(),
      validateToken: vi.fn(),
      changePassword: vi.fn(),
    };

    authController = new AuthController(mockAuthUseCases as any);

    mockRequest = {
      body: {},
      headers: {},
    };

    mockResponse = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
      send: vi.fn().mockReturnThis(),
    };

    mockNext = vi.fn();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('register', () => {
    it('should return 201 and user with tokens on successful registration', async () => {
      const mockUser = {
        id: 'user-id',
        email: 'test@example.com',
        name: 'Test User',
        role: UserRole.CLIENT,
        toPublic: () => ({ id: 'user-id', email: 'test@example.com', name: 'Test User', role: UserRole.CLIENT }),
      };
      const mockTokens = { accessToken: 'access-token', refreshToken: 'refresh-token' };

      mockRequest.body = {
        email: 'test@example.com',
        password: 'Password123!@#',
        name: 'Test User',
      };

      mockAuthUseCases.register.mockResolvedValue({ user: mockUser, tokens: mockTokens });

      await authController.register(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith({
        user: mockUser.toPublic(),
        tokens: mockTokens,
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should call next with error on registration failure', async () => {
      mockRequest.body = {
        email: 'test@example.com',
        password: 'Password123!@#',
        name: 'Test User',
      };

      const error = new Error('Email already registered');
      mockAuthUseCases.register.mockRejectedValue(error);

      await authController.register(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(error);
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should validate request body with Zod schema', async () => {
      mockRequest.body = {
        email: 'invalid-email',
        password: 'short',
        name: '',
      };

      await authController.register(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(mockAuthUseCases.register).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('should return user and tokens on successful login', async () => {
      const mockUser = {
        id: 'user-id',
        email: 'test@example.com',
        name: 'Test User',
        role: UserRole.CLIENT,
        toPublic: () => ({ id: 'user-id', email: 'test@example.com', name: 'Test User', role: UserRole.CLIENT }),
      };
      const mockTokens = { accessToken: 'access-token', refreshToken: 'refresh-token' };

      mockRequest.body = {
        email: 'test@example.com',
        password: 'password123',
      };

      mockAuthUseCases.login.mockResolvedValue({ user: mockUser, tokens: mockTokens });

      await authController.login(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.json).toHaveBeenCalledWith({
        user: mockUser.toPublic(),
        tokens: mockTokens,
      });
    });

    it('should call next with error on login failure', async () => {
      mockRequest.body = {
        email: 'test@example.com',
        password: 'wrong-password',
      };

      const error = new Error('Invalid credentials');
      mockAuthUseCases.login.mockRejectedValue(error);

      await authController.login(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });

  describe('refresh', () => {
    it('should return new tokens on valid refresh token', async () => {
      const mockTokens = { accessToken: 'new-access-token', refreshToken: 'new-refresh-token' };

      mockRequest.body = { refreshToken: 'valid-refresh-token' };
      mockAuthUseCases.refreshToken.mockResolvedValue(mockTokens);

      await authController.refresh(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.json).toHaveBeenCalledWith(mockTokens);
    });

    it('should call next with error on invalid refresh token', async () => {
      mockRequest.body = { refreshToken: 'invalid-refresh-token' };
      mockAuthUseCases.refreshToken.mockRejectedValue(new Error('Invalid refresh token'));

      await authController.refresh(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe('me', () => {
    it('should return user data when authenticated', async () => {
      const mockUser = {
        id: 'user-id',
        email: 'test@example.com',
        name: 'Test User',
        role: UserRole.CLIENT,
        toPublic: () => ({ id: 'user-id', email: 'test@example.com', name: 'Test User', role: UserRole.CLIENT }),
      };

      (mockRequest as any).user = mockUser;

      await authController.me(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.json).toHaveBeenCalledWith(mockUser.toPublic());
    });

    it('should return 401 when not authenticated', async () => {
      (mockRequest as any).user = null;

      await authController.me(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Not authenticated' });
    });
  });

  describe('changePassword', () => {
    it('should return 204 on successful password change', async () => {
      const mockUser = { id: 'user-id', email: 'test@example.com', name: 'Test User', role: UserRole.CLIENT };

      (mockRequest as any).user = mockUser;
      mockRequest.body = { currentPassword: 'CurrentPass123!', newPassword: 'NewPass123!@#$' };
      mockAuthUseCases.changePassword.mockResolvedValue(undefined);

      await authController.changePassword(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(204);
      expect(mockResponse.send).toHaveBeenCalled();
      expect(mockAuthUseCases.changePassword).toHaveBeenCalledWith('user-id', 'CurrentPass123!', 'NewPass123!@#$');
    });

    it('should return 401 when not authenticated', async () => {
      (mockRequest as any).user = null;
      mockRequest.body = { currentPassword: 'CurrentPass123!', newPassword: 'NewPass123!@#$' };

      await authController.changePassword(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Not authenticated' });
    });

    it('should call next with error on failure', async () => {
      const mockUser = { id: 'user-id', email: 'test@example.com', name: 'Test User', role: UserRole.CLIENT };
      (mockRequest as any).user = mockUser;
      mockRequest.body = { currentPassword: 'WrongPass123!', newPassword: 'NewPass123!@#$' };

      const error = new Error('Current password is incorrect');
      mockAuthUseCases.changePassword.mockRejectedValue(error);

      await authController.changePassword(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });
});

// Test utilities
export const createMockUser = (overrides: Partial<{
  id: string;
  email: string;
  name: string;
  role: UserRole;
}> = {}) => {
  return User.create({
    email: overrides.email || 'test@example.com',
    passwordHash: 'hashed-password',
    name: overrides.name || 'Test User',
    role: overrides.role || UserRole.CLIENT,
  });
};

export const createMockTokens = (): AuthTokens => ({
  accessToken: 'mock-access-token',
  refreshToken: 'mock-refresh-token',
});