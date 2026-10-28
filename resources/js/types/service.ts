export interface Category {
  id: string;
  slug: string;
  name: string;
}

export type PricingType = 'fixed' | 'starting' | 'per_unit' | 'inspection' | 'quote' | 'packages' | 'unlisted';

export interface ServicePackage {
  id: string;
  name: string;
  price: number;
  features: string[];
}

export interface Pricing {
  type: PricingType;
  amount?: number;
  unitLabel?: string;
  packages?: ServicePackage[];
}

export interface ServiceFlags {
  isEmergency: boolean;
  isPopular: boolean;
  hasSpecificWarranty: boolean;
}

export interface ServiceMedia {
  heroImage?: string;
  gallery?: string[];
}

export interface ProcessStep {
  title: string;
  description: string;
}

export interface Benefit {
  title: string;
  description: string;
}

export interface FAQ {
  question: string;
  answer: string;
}

export interface ServiceSEO {
  title: string;
  description: string;
  keywords: string[];
}

export interface Service {
  id: string;
  categoryId: string;
  slug: string;
  title: string;
  shortDescription: string;
  flags: ServiceFlags;
  pricing: Pricing;
  includedItems?: string[];
  excludedItems?: string[];
  processSteps?: ProcessStep[];
  benefits?: Benefit[];
  faqs?: FAQ[];
  media?: ServiceMedia;
  seo?: ServiceSEO;
}

export interface GlobalConfig {
  phone: string;
  whatsapp: string;
  serviceAreas: string[];
  stats: {
    label: string;
    value: string;
  }[];
}
