export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number; // em minutos
  icon: string;
  image?: string;
  popular?: boolean;
  features?: string[];
}

export interface PricingTier {
  id: string;
  name: string;
  price: number;
  description: string;
  services: string[];
  popular?: boolean;
  cta: string;
}

export interface GalleryItem {
  id: string;
  image: string;
  alt: string;
  category: string;
  width?: number;
  height?: number;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  image: string;
  bio: string;
  instagram?: string;
  specialties: string[];
}

export interface ContactInfo {
  whatsapp: string;
  phone: string;
  email: string;
  address: {
    street: string;
    neighborhood: string;
    city: string;
    state: string;
    zip: string;
  };
  hours: {
    weekdays: string;
    saturday: string;
    sunday: string;
  };
  social: {
    instagram: string;
    facebook?: string;
    tiktok?: string;
  };
}

export interface NavItem {
  label: string;
  href: string;
}

export interface ScrollSection {
  id: string;
  label: string;
}