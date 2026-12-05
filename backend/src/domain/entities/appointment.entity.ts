export enum AppointmentStatus {
  SCHEDULED = 'SCHEDULED',
  CONFIRMED = 'CONFIRMED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW',
}

export interface AppointmentProps {
  id: string;
  clientId: string;
  professionalId: string;
  serviceId: string;
  date: Date; // Date only (time stored separately)
  time: string; // HH:mm format
  status: AppointmentStatus;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class Appointment {
  private constructor(private readonly props: AppointmentProps) {}

  static create(props: Omit<AppointmentProps, 'id' | 'createdAt' | 'updatedAt'>): Appointment {
    return new Appointment({
      ...props,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  static fromPersistence(props: AppointmentProps): Appointment {
    return new Appointment(props);
  }

  get id(): string { return this.props.id; }
  get clientId(): string { return this.props.clientId; }
  get professionalId(): string { return this.props.professionalId; }
  get serviceId(): string { return this.props.serviceId; }
  get date(): Date { return this.props.date; }
  get time(): string { return this.props.time; }
  get status(): AppointmentStatus { return this.props.status; }
  get notes(): string | null | undefined { return this.props.notes; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  // Business logic
  confirm(): Appointment {
    if (this.props.status !== AppointmentStatus.SCHEDULED) {
      throw new Error('Only scheduled appointments can be confirmed');
    }
    return new Appointment({ ...this.props, status: AppointmentStatus.CONFIRMED, updatedAt: new Date() });
  }

  complete(): Appointment {
    if (this.props.status !== AppointmentStatus.CONFIRMED) {
      throw new Error('Only confirmed appointments can be completed');
    }
    return new Appointment({ ...this.props, status: AppointmentStatus.COMPLETED, updatedAt: new Date() });
  }

  cancel(): Appointment {
    if ([AppointmentStatus.COMPLETED, AppointmentStatus.CANCELLED].includes(this.props.status)) {
      throw new Error('Cannot cancel completed or already cancelled appointment');
    }
    return new Appointment({ ...this.props, status: AppointmentStatus.CANCELLED, updatedAt: new Date() });
  }

  markNoShow(): Appointment {
    if (this.props.status !== AppointmentStatus.CONFIRMED) {
      throw new Error('Only confirmed appointments can be marked as no-show');
    }
    return new Appointment({ ...this.props, status: AppointmentStatus.NO_SHOW, updatedAt: new Date() });
  }

  reschedule(newDate: Date, newTime: string): Appointment {
    if ([AppointmentStatus.COMPLETED, AppointmentStatus.CANCELLED, AppointmentStatus.NO_SHOW].includes(this.props.status)) {
      throw new Error('Cannot reschedule completed, cancelled, or no-show appointment');
    }
    return new Appointment({ ...this.props, date: newDate, time: newTime, updatedAt: new Date() });
  }

  addNotes(notes: string): Appointment {
    return new Appointment({ ...this.props, notes, updatedAt: new Date() });
  }

  toPersistence(): AppointmentProps {
    return { ...this.props };
  }
}