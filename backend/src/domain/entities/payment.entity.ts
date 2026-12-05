export enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  REFUNDED = 'REFUNDED',
  FAILED = 'FAILED',
}

export interface PaymentProps {
  id: string;
  appointmentId: string;
  userId: string;
  amount: number; // in cents
  status: PaymentStatus;
  provider: string;
  providerId?: string | null;
  paidAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class Payment {
  private constructor(private readonly props: PaymentProps) {}

  static create(props: Omit<PaymentProps, 'id' | 'createdAt' | 'updatedAt'>): Payment {
    return new Payment({
      ...props,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  static fromPersistence(props: PaymentProps): Payment {
    return new Payment(props);
  }

  get id(): string { return this.props.id; }
  get appointmentId(): string { return this.props.appointmentId; }
  get userId(): string { return this.props.userId; }
  get amount(): number { return this.props.amount; }
  get amountFormatted(): string {
    return (this.props.amount / 100).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  }
  get status(): PaymentStatus { return this.props.status; }
  get provider(): string { return this.props.provider; }
  get providerId(): string | null | undefined { return this.props.providerId; }
  get paidAt(): Date | null | undefined { return this.props.paidAt; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  markAsPaid(providerId: string): Payment {
    return new Payment({
      ...this.props,
      status: PaymentStatus.PAID,
      providerId,
      paidAt: new Date(),
      updatedAt: new Date(),
    });
  }

  markAsFailed(): Payment {
    return new Payment({
      ...this.props,
      status: PaymentStatus.FAILED,
      updatedAt: new Date(),
    });
  }

  refund(): Payment {
    if (this.props.status !== PaymentStatus.PAID) {
      throw new Error('Only paid payments can be refunded');
    }
    return new Payment({
      ...this.props,
      status: PaymentStatus.REFUNDED,
      updatedAt: new Date(),
    });
  }

  toPersistence(): PaymentProps {
    return { ...this.props };
  }
}