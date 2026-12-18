import type { Availability } from '../entities/availability.entity';

export interface ProfessionalProps {
  id: string;
  userId: string;
  bio: string;
  role: string;
  availabilities?: Availability[];
  createdAt: Date;
  updatedAt: Date;
}

export class Professional {
  private constructor(private readonly props: ProfessionalProps) {}

  static create(props: Omit<ProfessionalProps, 'id' | 'createdAt' | 'updatedAt'>): Professional {
    return new Professional({
      ...props,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  static fromPersistence(props: ProfessionalProps): Professional {
    return new Professional(props);
  }

  get id(): string { return this.props.id; }
  get userId(): string { return this.props.userId; }
  get bio(): string { return this.props.bio; }
  get role(): string { return this.props.role; }
  get availabilities(): Availability[] | undefined { return this.props.availabilities; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  updateDetails(data: Partial<Pick<ProfessionalProps, 'bio' | 'role'>>): Professional {
    return new Professional({ ...this.props, ...data, updatedAt: new Date() });
  }

  toPersistence(): ProfessionalProps {
    return { ...this.props };
  }
}