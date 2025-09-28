export interface Company {
  id: string;
  name: string;
  taxId: string; // CNPJ/CPF/EIN
  primaryLanguage: 'pt' | 'en' | 'es';
  
  // Address
  zipCode: string;
  street: string;
  number: string;
  complement?: string;
  city: string;
  state: string;
  country: string;
  
  // Contacts
  contactEmail: string;
  supportEmail?: string;
  website?: string;
  
  // Social Media
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  twitter?: string;
  
  // Plan
  plan: 'starter' | 'basic' | 'pro' | 'enterprise';
  
  createdAt?: string;
  updatedAt?: string;
}

export const AVAILABLE_PLANS = [
  { value: 'starter', label: 'Starter' },
  { value: 'basic', label: 'Basic' },
  { value: 'pro', label: 'Pro' },
  { value: 'enterprise', label: 'Enterprise' }
];

export const AVAILABLE_LANGUAGES = [
  { value: 'pt', label: 'Português' },
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' }
];

export const COUNTRIES = [
  { value: 'BR', label: 'Brasil' },
  { value: 'US', label: 'United States' },
  { value: 'ES', label: 'España' },
  { value: 'PT', label: 'Portugal' },
  { value: 'MX', label: 'México' },
  { value: 'AR', label: 'Argentina' },
  { value: 'CL', label: 'Chile' },
  { value: 'CO', label: 'Colombia' },
  { value: 'PE', label: 'Perú' },
  { value: 'UY', label: 'Uruguay' }
];