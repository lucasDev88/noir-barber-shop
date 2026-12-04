import type { Service, PricingTier, GalleryItem, TeamMember, ContactInfo, NavItem, ScrollSection } from '../types';

export const BARBERSHOP_NAME = 'NOIR BARBERSHOP';
export const BARBERSHOP_TAGLINE = 'Onde a tradição encontra a precisão moderna';
export const BARBERSHOP_DESCRIPTION = 'Mais que uma barbearia, uma experiência de grooming masculino elevada ao seu mais alto padrão.';

export const navItems: NavItem[] = [
  { label: 'Início', href: '#home' },
  { label: 'Serviços', href: '#services' },
  { label: 'Preços', href: '#pricing' },
  { label: 'Sobre', href: '#about' },
  { label: 'Galeria', href: '#gallery' },
  { label: 'Contato', href: '#contact' },
];

export const scrollSections: ScrollSection[] = [
  { id: 'home', label: 'Início' },
  { id: 'services', label: 'Serviços' },
  { id: 'pricing', label: 'Preços' },
  { id: 'about', label: 'Sobre' },
  { id: 'gallery', label: 'Galeria' },
  { id: 'contact', label: 'Contato' },
];

export const services: Service[] = [
  {
    id: 'corte-masculino',
    name: 'Corte Masculino',
    description: 'Corte personalizado com tesoura e máquina, adaptado ao seu tipo de cabelo e formato de rosto.',
    price: 65,
    duration: 40,
    icon: 'scissors',
    popular: true,
    features: ['Consulta de estilo', 'Lavagem inclusa', 'Finalização com produto premium', 'Ajuste de barba leve'],
  },
  {
    id: 'degrade-fade',
    name: 'Degradê (Fade)',
    description: 'Técnica de transição perfeita entre comprimentos. Do skin fade ao low fade, execução impecável.',
    price: 75,
    duration: 45,
    icon: 'sparkles',
    popular: true,
    features: ['Skin/Mid/Low/High Fade', 'Design personalizado', 'Lavagem e hidratação', 'Finalização texturizada'],
  },
  {
    id: 'corte-barra',
    name: 'Corte + Barba',
    description: 'O combo completo: corte de cabelo sofisticado + barba esculpida com toalha quente e óleos premium.',
    price: 110,
    duration: 70,
    icon: 'user',
    popular: true,
    features: ['Corte personalizado', 'Barba completa com toalha quente', 'Esfoliação facial', 'Óleo e bálsamo premium'],
  },
  {
    id: 'barba-completa',
    name: 'Barba Completa',
    description: 'Escultura de barba com navalha, toalha quente, esfoliação e hidratação profunda.',
    price: 55,
    duration: 35,
    icon: 'spa',
    features: ['Desenho com navalha', 'Toalha quente aromática', 'Esfoliação facial', 'Hidratação com óleos nobres'],
  },
  {
    id: 'acabamento-sobrancelha',
    name: 'Acabamento & Sobrancelha',
    description: 'Detalhes que fazem a diferença: acabamento de nuca, pescoço e design de sobrancelha masculino.',
    price: 35,
    duration: 20,
    icon: 'feather',
    features: ['Acabamento nuca/pescoço', 'Design sobrancelha', 'Pinça e navalha', 'Hidratação local'],
  },
  {
    id: 'corte-infantil',
    name: 'Corte Infantil (até 12 anos)',
    description: 'Experiência divertida e tranquila para os pequenos, com paciência e técnica adequada.',
    price: 45,
    duration: 30,
    icon: 'baby',
    features: ['Ambiente kids-friendly', 'Corte com tesoura/máquina', 'Lavagem suave', 'Certificado "Primeiro Corte"'],
  },
  {
    id: 'tratamento-couro',
    name: 'Tratamento Couro Cabeludo',
    description: 'Terapia revitalizante com massagem, esfoliação e máscara nutritiva para couro cabeludo saudável.',
    price: 80,
    duration: 40,
    icon: 'droplets',
    features: ['Análise do couro cabeludo', 'Esfoliação detox', 'Massagem ativadora', 'Máscara nutritiva'],
  },
  {
    id: 'pigmentacao',
    name: 'Pigmentação Camuflagem',
    description: 'Técnica avançada para disfarçar falhas, entradas ou cabelos brancos com aspecto natural.',
    price: 180,
    duration: 90,
    icon: 'palette',
    features: ['Teste de cor', 'Pigmento hipoalergênico', 'Aspecto natural', 'Retoque incluso (30 dias)'],
  },
];

export const pricingTiers: PricingTier[] = [
  {
    id: 'essencial',
    name: 'Essencial',
    price: 65,
    description: 'Para quem busca o corte perfeito, sem complicação.',
    services: [
      'Corte personalizado (tesoura/máquina)',
      'Lavagem com shampoo premium',
      'Finalização com produto',
      'Consulta de estilo',
    ],
    cta: 'Agendar Corte',
  },
  {
    id: 'complete',
    name: 'Experiência Completa',
    price: 110,
    description: 'O melhor dos dois mundos: cabelo e barba impecáveis.',
    popular: true,
    services: [
      'Corte personalizado',
      'Barba completa com navalha',
      'Toalha quente aromática',
      'Esfoliação facial',
      'Óleo e bálsamo premium',
      'Lavagem e hidratação capilar',
    ],
    cta: 'Agendar Experiência',
  },
  {
    id: 'premium',
    name: 'Noir Signature',
    price: 180,
    description: 'Nossa experiência mais exclusiva, do couro cabeludo à barba.',
    services: [
      'Tudo do "Experiência Completa"',
      'Tratamento couro cabeludo',
      'Massagem relaxante (15 min)',
      'Máscara nutritiva capilar',
      'Design de sobrancelha',
      'Kit homecare exclusivo (3 itens)',
      'Agendamento prioritário vitalício',
    ],
    cta: 'Quero o Signature',
  },
];

export const galleryItems: GalleryItem[] = [
  {
    id: 'gallery-1',
    image: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=800&h=1000&fit=crop&crop=face',
    alt: 'Corte degradê executado com precisão',
    category: 'Fade',
    width: 800,
    height: 1000,
  },
  {
    id: 'gallery-2',
    image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800&h=1000&fit=crop&crop=face',
    alt: 'Barba esculpida com navalha tradicional',
    category: 'Barba',
    width: 800,
    height: 1000,
  },
  {
    id: 'gallery-3',
    image: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=1000&h=1000&fit=crop',
    alt: 'Corte clássico com tesoura',
    category: 'Clássico',
    width: 1000,
    height: 1000,
  },
  {
    id: 'gallery-4',
    image: 'https://images.unsplash.com/photo-1601690295208-2638647fe899?w=800&h=1000&fit=crop&crop=face',
    alt: 'Corte texturizado moderno',
    category: 'Moderno',
    width: 800,
    height: 1000,
  },
  {
    id: 'gallery-5',
    image: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=1000&h=1000&fit=crop',
    alt: 'Ambiente da barbearia Noir',
    category: 'Ambiente',
    width: 1000,
    height: 1000,
  },
  {
    id: 'gallery-6',
    image: 'https://images.unsplash.com/photo-1586993805187-d31f23c1f2a3?w=800&h=1000&fit=crop&crop=face',
    alt: 'Detalhe de acabamento na nuca',
    category: 'Detalhes',
    width: 800,
    height: 1000,
  },
  {
    id: 'gallery-7',
    image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=1000&h=800&fit=crop',
    alt: 'Ferramentas profissionais de barbeiro',
    category: 'Ferramentas',
    width: 1000,
    height: 800,
  },
  {
    id: 'gallery-8',
    image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&h=1000&fit=crop&crop=face',
    alt: 'Corte infantil estilo kids',
    category: 'Infantil',
    width: 800,
    height: 1000,
  },
];

export const teamMembers: TeamMember[] = [
  {
    id: 'rafael',
    name: 'Rafael Almeida',
    role: 'Fundador & Barbeiro Master',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
    bio: 'Com 15 anos de experiência, Rafael trouxe técnicas europeias de barbearia clássica para criar a identidade Noir. Especialista em visagismo masculino.',
    instagram: '@rafaelnoir',
    specialties: ['Visagismo', 'Fade Técnico', 'Barbearia Clássica'],
  },
  {
    id: 'marcos',
    name: 'Marcos Vinícius',
    role: 'Barbeiro Sênior',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
    bio: 'Especialista em cortes texturizados e modernos. Formado pela academia de barbearia de Londres, traz tendências globais para cada cliente.',
    instagram: '@marcoscuts',
    specialties: ['Cortes Modernos', 'Texturização', 'Coloração Masculina'],
  },
  {
    id: 'lucas',
    name: 'Lucas Ferreira',
    role: 'Barbeiro & Especialista em Barba',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=face',
    bio: 'Mestre na arte da navalha. Transformou a barba em sua tela, criando designs únicos e tratamentos personalizados para cada tipo de pele.',
    instagram: '@lucasbeard',
    specialties: ['Escultura de Barba', 'Tratamentos Faciais', 'Navalha Tradicional'],
  },
];

export const contactInfo: ContactInfo = {
  whatsapp: '5511999998888',
  phone: '(11) 99999-8888',
  email: 'contato@noirbarbershop.com.br',
  address: {
    street: 'Rua Oscar Freire, 1200 - Jardim Paulista',
    neighborhood: 'Jardim Paulista',
    city: 'São Paulo',
    state: 'SP',
    zip: '01426-001',
  },
  hours: {
    weekdays: 'Segunda a Sexta: 09h às 21h',
    saturday: 'Sábado: 08h às 20h',
    sunday: 'Domingo: Fechado',
  },
  social: {
    instagram: 'https://instagram.com/noirbarbershop',
    facebook: 'https://facebook.com/noirbarbershop',
    tiktok: 'https://tiktok.com/@noirbarbershop',
  },
};

export const stats = [
  { value: '15+', label: 'Anos de Experiência' },
  { value: '12.000+', label: 'Clientes Atendidos' },
  { value: '3', label: 'Barbeiros Especialistas' },
  { value: '4.9', label: 'Avaliação Google' },
];

export const whatsappMessage = `Olá! Gostaria de agendar um horário na Noir Barbershop. Podem me ajudar?`;