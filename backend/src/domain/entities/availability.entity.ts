export interface AvailabilityProps {
  id: string;
  professionalId: string;
  dayOfWeek: number; // 0 = Sunday, 6 = Saturday
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  isActive: boolean;
}

export class Availability {
  private constructor(private readonly props: AvailabilityProps) {}

  static create(props: Omit<AvailabilityProps, 'id'>): Availability {
    return new Availability({
      ...props,
      id: crypto.randomUUID(),
    });
  }

  static fromPersistence(props: AvailabilityProps): Availability {
    return new Availability(props);
  }

  get id(): string { return this.props.id; }
  get professionalId(): string { return this.props.professionalId; }
  get dayOfWeek(): number { return this.props.dayOfWeek; }
  get startTime(): string { return this.props.startTime; }
  get endTime(): string { return this.props.endTime; }
  get isActive(): boolean { return this.props.isActive; }

  // Business logic
  getDayName(): string {
    const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    return days[this.props.dayOfWeek];
  }

  isTimeInRange(time: string): boolean {
    return time >= this.props.startTime && time < this.props.endTime;
  }

  generateSlots(slotDurationMinutes: number = 30): string[] {
    const slots: string[] = [];
    const [startHour, startMin] = this.props.startTime.split(':').map(Number);
    const [endHour, endMin] = this.props.endTime.split(':').map(Number);

    let currentMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;

    while (currentMinutes + slotDurationMinutes <= endMinutes) {
      const hour = Math.floor(currentMinutes / 60).toString().padStart(2, '0');
      const minute = (currentMinutes % 60).toString().padStart(2, '0');
      slots.push(`${hour}:${minute}`);
      currentMinutes += slotDurationMinutes;
    }

    return slots;
  }

  update(data: Partial<Pick<AvailabilityProps, 'startTime' | 'endTime' | 'isActive'>>): Availability {
    return new Availability({ ...this.props, ...data });
  }

  toPersistence(): AvailabilityProps {
    return { ...this.props };
  }
}