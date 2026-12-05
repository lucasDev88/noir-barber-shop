export interface ServiceProps {
  id: string;
  name: string;
  description: string;
  price: number; // in cents
  durationMinutes: number;
  icon: string;
  imageUrl?: string | null;
  popular: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Service {
  private constructor(private readonly props: ServiceProps) {}

  static create(props: Omit<ServiceProps, 'id' | 'createdAt' | 'updatedAt'>): Service {
    return new Service({
      ...props,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  static fromPersistence(props: ServiceProps): Service {
    return new Service(props);
  }

  get id(): string { return this.props.id; }
  get name(): string { return this.props.name; }
  get description(): string { return this.props.description; }
  get price(): number { return this.props.price; }
  get priceFormatted(): string {
    return (this.props.price / 100).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  }
  get durationMinutes(): number { return this.props.durationMinutes; }
  get icon(): string { return this.props.icon; }
  get imageUrl(): string | null | undefined { return this.props.imageUrl; }
  get popular(): boolean { return this.props.popular; }
  get isActive(): boolean { return this.props.isActive; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  updateDetails(data: Partial<Pick<ServiceProps, 'name' | 'description' | 'price' | 'durationMinutes' | 'icon' | 'imageUrl' | 'popular' | 'isActive'>>): Service {
    return new Service({ ...this.props, ...data, updatedAt: new Date() });
  }

  toPersistence(): ServiceProps {
    return { ...this.props };
  }
}