import { inject, injectable } from 'inversify';
import { User, UserRole } from '@domain/entities/user.entity';
import { USER_REPOSITORY, UserRepository } from '@domain/repositories/user.repository';
import { compare, hash } from 'bcryptjs';
import { sign, verify, SignOptions } from 'jsonwebtoken';

export { UserRole };

export interface RegisterDTO {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role?: UserRole;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface TokenPayload {
  sub: string;
  email: string;
  role: UserRole;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

@injectable()
export class AuthUseCases {
  constructor(
    @inject(USER_REPOSITORY) private readonly userRepository: UserRepository
  ) {}

  private readonly JWT_SECRET = this.getRequiredEnv('JWT_SECRET');
  private readonly JWT_REFRESH_SECRET = this.getRequiredEnv('JWT_REFRESH_SECRET');
  private readonly JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? '7d';
  private readonly JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN ?? '30d';

  private getRequiredEnv(key: string): string {
    const value = process.env[key];
    if (!value) {
      throw new Error(`${key} environment variable is required but not set`);
    }
    if (value.length < 32) {
      throw new Error(`${key} must be at least 32 characters long`);
    }
    return value;
  }

  async register(dto: RegisterDTO): Promise<{ user: User; tokens: AuthTokens }> {
    // Check if email already exists
    const existing = await this.userRepository.findByEmail(dto.email);
    if (existing) {
      throw new Error('Email already registered');
    }

    // Hash password
    const passwordHash = await hash(dto.password, 12);

    // Create user
    const user = User.create({
      email: dto.email,
      passwordHash,
      name: dto.name,
      phone: dto.phone,
      role: dto.role ?? UserRole.CLIENT,
    });

    const savedUser = await this.userRepository.save(user);
    const tokens = this.generateTokens(savedUser);

    return { user: savedUser, tokens };
  }

  async login(dto: LoginDTO): Promise<{ user: User; tokens: AuthTokens }> {
    const user = await this.userRepository.findByEmail(dto.email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isValid = await compare(dto.password, user.passwordHash);
    if (!isValid) {
      throw new Error('Invalid credentials');
    }

    const tokens = this.generateTokens(user);
    return { user, tokens };
  }

  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    let payload: TokenPayload;
    try {
      payload = verify(refreshToken, this.JWT_REFRESH_SECRET) as TokenPayload;
    } catch {
      throw new Error('Invalid refresh token');
    }

    const user = await this.userRepository.findById(payload.sub);
    if (!user) {
      throw new Error('User not found');
    }
    return this.generateTokens(user);
  }

  validateToken(token: string): TokenPayload {
    try {
      return verify(token, this.JWT_SECRET) as TokenPayload;
    } catch {
      throw new Error('Invalid token');
    }
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const isValid = await compare(currentPassword, user.passwordHash);
    if (!isValid) {
      throw new Error('Current password is incorrect');
    }

    const passwordHash = await hash(newPassword, 12);
    const updatedUser = user.updatePassword(passwordHash);
    await this.userRepository.save(updatedUser);
  }

  private generateTokens(user: User): AuthTokens {
    const payload: TokenPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = sign(payload, this.JWT_SECRET, {
      expiresIn: this.JWT_EXPIRES_IN,
    } as SignOptions);

    const refreshToken = sign(payload, this.JWT_REFRESH_SECRET, {
      expiresIn: this.JWT_REFRESH_EXPIRES_IN,
    } as SignOptions);

    return { accessToken, refreshToken };
  }
}