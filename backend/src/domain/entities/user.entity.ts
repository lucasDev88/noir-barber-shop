export enum UserRole {
  CLIENT = 'CLIENT',
  PROFESSIONAL = 'PROFESSIONAL',
  ADMIN = 'ADMIN',
}

export interface UserProps {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  phone?: string | null;
  avatarUrl?: string | null;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export class User {
  private constructor(private readonly props: UserProps) {}

  static create(props: Omit<UserProps, 'id' | 'createdAt' | 'updatedAt'>): User {
    return new User({
      ...props,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  static fromPersistence(props: UserProps): User {
    return new User(props);
  }

  get id(): string { return this.props.id; }
  get email(): string { return this.props.email; }
  get passwordHash(): string { return this.props.passwordHash; }
  get name(): string { return this.props.name; }
  get phone(): string | null | undefined { return this.props.phone; }
  get avatarUrl(): string | null | undefined { return this.props.avatarUrl; }
  get role(): UserRole { return this.props.role; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  updateName(name: string): User {
    return new User({ ...this.props, name, updatedAt: new Date() });
  }

  updatePhone(phone: string | null): User {
    return new User({ ...this.props, phone, updatedAt: new Date() });
  }

  updateAvatar(avatarUrl: string | null): User {
    return new User({ ...this.props, avatarUrl, updatedAt: new Date() });
  }

  updatePassword(passwordHash: string): User {
    return new User({ ...this.props, passwordHash, updatedAt: new Date() });
  }

  toPersistence(): UserProps {
    return { ...this.props };
  }

  toPublic(): Omit<UserProps, 'passwordHash'> {
    const { passwordHash: _passwordHash, ...publicProps } = this.props;
    return publicProps;
  }
}