export interface LocalizedText {
  pt: string;
  en: string;
  es: string;
}

export interface AssemblyStep {
  id: string;
  text: LocalizedText;
  image?: string;
}

export interface Recipe {
  title: LocalizedText;
  ingredients: LocalizedText;
  instructions: LocalizedText;
  image?: string;
}

export interface Manufacturer {
  name: LocalizedText; // Corrigido: volta para LocalizedText conforme dados reais
  address: LocalizedText; // Corrigido: volta para LocalizedText conforme dados reais
  website: LocalizedText; // Corrigido: volta para LocalizedText conforme dados reais
  logo?: string;
  taxId?: string; // CNPJ do fabricante (para produtos terceirizados)
  isCompanyData?: boolean; // Indica se está usando dados da empresa cadastrada
  socialMedia?: {
    instagram?: string;
    facebook?: string;
    twitter?: string;
  };
}

export interface Product {
  id: string;
  name: LocalizedText; // Corrigido: volta para LocalizedText conforme dados reais
  description?: LocalizedText;
  sku?: string;
  barcode?: string;
  category: string;
  subcategory?: string;
  weight?: number;
  dimensions?: {
    width?: number;
    height?: number;
    depth?: number;
    unit?: string;
  };
  images?: string[];
  videos?: string[];
  documents?: string[];
  // Propriedades específicas de imagem para compatibilidade com o código existente
  productImage?: string;
  descriptionImage?: string;
  warningImage?: string;
  netWeight: LocalizedText;
  nutritionalInfo?: LocalizedText; // URLs das imagens das tabelas nutricionais por idioma
  ingredients: LocalizedText;
  allergens: LocalizedText;
  warningText: LocalizedText;
  recipe?: Recipe;
  assemblySteps: AssemblyStep[];
  manufacturer: Manufacturer;
  metadata?: Record<string, any>;
  qrCode?: string;
  createdAt?: Date;
  updatedAt?: Date;
}