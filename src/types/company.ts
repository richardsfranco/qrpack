export interface Company {
  id: string;
  name: string;
  taxId: string; // CNPJ/CPF/EIN
  tax_id?: string; // Alias para compatibilidade com Supabase
  primaryLanguage: 'pt' | 'en' | 'es';
  
  // Address
  zipCode: string;
  street: string;
  number: string;
  complement?: string;
  city: string;
  state: string;
  country: string;
  address?: any; // Para compatibilidade com dados JSON do Supabase
  
  // Contacts
  contactEmail: string;
  phone?: string;
  supportEmail?: string;
  website?: string;
  
  // Logo
  logo_url?: string;
  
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
  { 
    value: 'starter', 
    label: 'companySetup:starter',
    features: [
      'companySetup:starterFeature1',
      'companySetup:starterFeature2'
    ]
  },
  { 
    value: 'basic', 
    label: 'companySetup:basic',
    features: [
      'companySetup:basicFeature1',
      'companySetup:basicFeature2',
      'companySetup:basicFeature3'
    ]
  },
  { 
    value: 'pro', 
    label: 'companySetup:pro',
    features: [
      'companySetup:proFeature1',
      'companySetup:proFeature2',
      'companySetup:proFeature3',
      'companySetup:proFeature4'
    ]
  },
  { 
    value: 'enterprise', 
    label: 'companySetup:enterprise',
    features: [
      'companySetup:enterpriseFeature1',
      'companySetup:enterpriseFeature2',
      'companySetup:enterpriseFeature3',
      'companySetup:enterpriseFeature4'
    ]
  }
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