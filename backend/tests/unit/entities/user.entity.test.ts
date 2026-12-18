import { describe, it, expect, beforeEach } from 'vitest';
import { User, UserRole } from '@domain/entities/user.entity';

// Add custom matchers for this test file
import { expect as vitestExpect } from 'vitest';

vitestExpect.extend({
  toBeValidUUID(received: string) {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const pass = uuidRegex.test(received);
    return {
      pass,
      message: () => pass
        ? `expected ${received} not to be a valid UUID`
        : `expected ${received} to be a valid UUID`,
    };
  },
});

declare global {
  namespace Vi {
    interface Jest {
      toBeValidUUID(): void;
    }
  }
}

describe('User Entity', () => {
  const validUserProps = {
    email: 'test@example.com',
    passwordHash: 'hashedPassword123',
    name: 'John Doe',
    phone: '+5511999999999',
    avatarUrl: 'https://example.com/avatar.jpg',
    role: UserRole.CLIENT,
  };

  describe('create', () => {
    it('should create a user with all required fields', () => {
      const user = User.create(validUserProps);

      expect(user.id).toBeDefined();
      expect(user.id).toBeValidUUID();
      expect(user.email).toBe(validUserProps.email);
      expect(user.passwordHash).toBe(validUserProps.passwordHash);
      expect(user.name).toBe(validUserProps.name);
      expect(user.phone).toBe(validUserProps.phone);
      expect(user.avatarUrl).toBe(validUserProps.avatarUrl);
      expect(user.role).toBe(UserRole.CLIENT);
      expect(user.createdAt).toBeInstanceOf(Date);
      expect(user.updatedAt).toBeInstanceOf(Date);
    });

    it('should create a user with optional phone and avatarUrl as null', () => {
      const user = User.create({
        email: 'test2@example.com',
        passwordHash: 'hash',
        name: 'Jane',
        phone: null,
        avatarUrl: null,
        role: UserRole.PROFESSIONAL,
      });

      expect(user.phone).toBeNull();
      expect(user.avatarUrl).toBeNull();
      expect(user.role).toBe(UserRole.PROFESSIONAL);
    });

    it('should create a user with undefined optional fields', () => {
      const user = User.create({
        email: 'test3@example.com',
        passwordHash: 'hash',
        name: 'Bob',
        role: UserRole.ADMIN,
      });

      expect(user.phone).toBeUndefined();
      expect(user.avatarUrl).toBeUndefined();
      expect(user.role).toBe(UserRole.ADMIN);
    });
  });

  describe('fromPersistence', () => {
    it('should reconstruct user from persistence data', () => {
      const persistenceData = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: 'persisted@example.com',
        passwordHash: 'persistedHash',
        name: 'Persisted User',
        phone: '+5511888888888',
        avatarUrl: 'https://example.com/avatar.jpg',
        role: UserRole.PROFESSIONAL,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-15'),
      };

      const user = User.fromPersistence(persistenceData);

      expect(user.id).toBe(persistenceData.id);
      expect(user.email).toBe(persistenceData.email);
      expect(user.passwordHash).toBe(persistenceData.passwordHash);
      expect(user.name).toBe(persistenceData.name);
      expect(user.phone).toBe(persistenceData.phone);
      expect(user.avatarUrl).toBe(persistenceData.avatarUrl);
      expect(user.role).toBe(UserRole.PROFESSIONAL);
      expect(user.createdAt).toEqual(persistenceData.createdAt);
      expect(user.updatedAt).toEqual(persistenceData.updatedAt);
    });
  });

  describe('getters', () => {
    it('should return correct values for all getters', () => {
      const user = User.create(validUserProps);

      expect(user.id).toBeDefined();
      expect(user.email).toBe(validUserProps.email);
      expect(user.passwordHash).toBe(validUserProps.passwordHash);
      expect(user.name).toBe(validUserProps.name);
      expect(user.phone).toBe(validUserProps.phone);
      expect(user.avatarUrl).toBe(validUserProps.avatarUrl);
      expect(user.role).toBe(UserRole.CLIENT);
      expect(user.createdAt).toBeInstanceOf(Date);
      expect(user.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('updateName', () => {
    it('should update name and return new instance', () => {
      const user = User.create(validUserProps);
      const originalUpdatedAt = user.updatedAt;

      const updatedUser = user.updateName('Jane Doe');

      expect(updatedUser.name).toBe('Jane Doe');
      expect(updatedUser.email).toBe(validUserProps.email); // unchanged
      expect(updatedUser.updatedAt.getTime()).toBeGreaterThanOrEqual(originalUpdatedAt.getTime());
      expect(updatedUser.id).toBe(user.id);
    });

    it('should return new instance (immutability)', () => {
      const user = User.create(validUserProps);
      const updatedUser = user.updateName('New Name');

      expect(updatedUser).not.toBe(user);
      expect(user.name).toBe(validUserProps.name);
    });
  });

  describe('updatePhone', () => {
    it('should update phone to new value', () => {
      const user = User.create(validUserProps);
      const updatedUser = user.updatePhone('+5511888888888');

      expect(updatedUser.phone).toBe('+5511888888888');
      expect(updatedUser.updatedAt.getTime()).toBeGreaterThanOrEqual(user.updatedAt.getTime());
    });

    it('should update phone to null', () => {
      const user = User.create(validUserProps);
      const updatedUser = user.updatePhone(null);

      expect(updatedUser.phone).toBeNull();
    });

    it('should return new instance (immutability)', () => {
      const user = User.create(validUserProps);
      const updatedUser = user.updatePhone('+5511777777777');

      expect(updatedUser).not.toBe(user);
      expect(user.phone).toBe(validUserProps.phone);
    });
  });

  describe('updateAvatar', () => {
    it('should update avatarUrl to new value', () => {
      const user = User.create(validUserProps);
      const updatedUser = user.updateAvatar('https://example.com/new-avatar.jpg');

      expect(updatedUser.avatarUrl).toBe('https://example.com/new-avatar.jpg');
      expect(updatedUser.updatedAt.getTime()).toBeGreaterThanOrEqual(user.updatedAt.getTime());
    });

    it('should update avatarUrl to null', () => {
      const user = User.create(validUserProps);
      const updatedUser = user.updateAvatar(null);

      expect(updatedUser.avatarUrl).toBeNull();
    });

    it('should return new instance (immutability)', () => {
      const user = User.create(validUserProps);
      const updatedUser = user.updateAvatar('https://example.com/new.jpg');

      expect(updatedUser).not.toBe(user);
      expect(user.avatarUrl).toBe(validUserProps.avatarUrl);
    });
  });

  describe('updatePassword', () => {
    it('should update passwordHash and return new instance', () => {
      const user = User.create(validUserProps);
      const originalUpdatedAt = user.updatedAt;

      const updatedUser = user.updatePassword('newHashedPassword456');

      expect(updatedUser.passwordHash).toBe('newHashedPassword456');
      expect(updatedUser.updatedAt.getTime()).toBeGreaterThanOrEqual(originalUpdatedAt.getTime());
      expect(updatedUser.id).toBe(user.id);
    });

    it('should return new instance (immutability)', () => {
      const user = User.create(validUserProps);
      const updatedUser = user.updatePassword('newHash');

      expect(updatedUser).not.toBe(user);
      expect(user.passwordHash).toBe(validUserProps.passwordHash);
    });
  });

  describe('toPublic', () => {
    it('should return user data without passwordHash', () => {
      const user = User.create(validUserProps);
      const publicData = user.toPublic();

      expect(publicData).toEqual({
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      });
      expect(publicData).not.toHaveProperty('passwordHash');
    });

    it('should not include passwordHash in any case', () => {
      const user = User.create(validUserProps);
      const publicData = user.toPublic();

      expect('passwordHash' in publicData).toBe(false);
    });
  });

  describe('toPersistence', () => {
    it('should return all fields for database persistence', () => {
      const user = User.create(validUserProps);
      const persistenceData = user.toPersistence();

      expect(persistenceData).toEqual({
        id: user.id,
        email: user.email,
        passwordHash: user.passwordHash,
        name: user.name,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      });
    });

    it('should include passwordHash for persistence', () => {
      const user = User.create(validUserProps);
      const persistenceData = user.toPersistence();

      expect(persistenceData.passwordHash).toBe(validUserProps.passwordHash);
    });
  });

  describe('UserRole enum', () => {
    it('should have correct values', () => {
      expect(UserRole.CLIENT).toBe('CLIENT');
      expect(UserRole.PROFESSIONAL).toBe('PROFESSIONAL');
      expect(UserRole.ADMIN).toBe('ADMIN');
    });
  });

  describe('immutability', () => {
    it('should not mutate original user on any operation', () => {
      const user = User.create(validUserProps);
      const originalProps = {
        id: user.id,
        email: user.email,
        passwordHash: user.passwordHash,
        name: user.name,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      };

      user.updateName('New Name');
      user.updatePhone('+5511777777777');
      user.updateAvatar('https://example.com/new.jpg');
      user.updatePassword('newHash');

      expect(user.id).toBe(originalProps.id);
      expect(user.email).toBe(originalProps.email);
      expect(user.passwordHash).toBe(originalProps.passwordHash);
      expect(user.name).toBe(originalProps.name);
      expect(user.phone).toBe(originalProps.phone);
      expect(user.avatarUrl).toBe(originalProps.avatarUrl);
      expect(user.role).toBe(originalProps.role);
      expect(user.createdAt).toEqual(originalProps.createdAt);
      expect(user.updatedAt).toEqual(originalProps.updatedAt);
    });
  });
});