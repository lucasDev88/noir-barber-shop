import type { Service, Professional } from '../types';

// Mock services
export const SERVICES: Service[] = [
  {
    id: '1',
    name: 'Corte Clássico',
    description: 'Corte tradicional para homens com estilo clássico.',
    price: 80,
    durationMinutes: 45,
    icon: 'cut',
    imageUrl: '/assets/services/cut.svg',
    popular: true,
  },
  {
    id: '2',
    name: 'Barba Premium',
    description: 'Modelagem completa de barba com produtos premium.',
    price: 120,
    durationMinutes: 60,
    icon: 'beard',
    imageUrl: '/assets/services/beard.svg',
    popular: true,
  },
  {
    id: '3',
    name: 'Corte Moderno',
    description: 'Estilo contemporâneo com linhas definidas.',
    price: 90,
    durationMinutes: 50,
    icon: 'cut',
    imageUrl: '/assets/services/modern-cut.svg',
    popular: false,
  },
  {
    id: '4',
    name: 'Barba Light',
    description: 'Manutenção leve da barba com toque natural.',
    price: 85,
    durationMinutes: 40,
    icon: 'beard',
    imageUrl: '/assets/services/light-beard.svg',
    popular: false,
  },
  {
    id: '5',
    name: 'Corte para Cabelo Curto',
    description: 'Corte adequado para cabelos curtos e modernos.',
    price: 70,
    durationMinutes: 35,
    icon: 'short-hair',
    imageUrl: '/assets/services/short.svg',
    popular: false,
  },
  {
    id: '6',
    name: 'Barba Premium Plus',
    description: 'Modelagem avançada com acabamento detalhado.',
    price: 150,
    durationMinutes: 75,
    icon: 'beard',
    imageUrl: '/assets/services/premium-beard.svg',
    popular: true,
  },
];

// Mock professionals
export const PROFESSIONALS: Professional[] = [
  {
    id: '1',
    name: 'Rafael Silva',
    photoUrl: '/assets/professionals/rafael.jpg',
    bio: 'Especialista em cortes modernos e barbas premium.',
    role: 'Professional',
    specialties: ['Corte Moderno', 'Barba Premium'],
  },
  {
    id: '2',
    name: 'Carlos Mendes',
    photoUrl: '/assets/professionals/carlos.jpg',
    bio: 'Especialista em cortes clássicos e cuidados com a barba.',
    role: 'Professional',
    specialties: ['Corte Clássico', 'Barba Premium'],
  },
  {
    id: '3',
    name: 'Marcos Oliveira',
    photoUrl: '/assets/professionals/marcos.jpg',
    bio: 'Especialista em estilos contemporâneos e cortes para cabelos curtos.',
    role: 'Professional',
    specialties: ['Corte Moderno', 'Corte para Cabelo Curto'],
  },
];

// Mock appointments (for profile page)
export const MOCK_APPOINTMENTS: Array<{
  id: string;
  service: Service;
  professional: Professional;
  date: string;
  time: string;
  status: 'SCHEDULED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
}> = [
  {
    id: '1',
    service: SERVICES[0],
    professional: PROFESSIONALS[0],
    date: '2026-01-15',
    time: '10:00',
    status: 'CONFIRMED',
  },
  {
    id: '2',
    service: SERVICES[1],
    professional: PROFESSIONALS[1],
    date: '2026-01-18',
    time: '15:30',
    status: 'SCHEDULED',
  },
];