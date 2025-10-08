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
  category: string;
  gramature?: string; // Gramatura da embalagem (ex: "250g", "500ml", "1kg")
  productImage?: string;
  description?: LocalizedText; // Descrição do produto (máximo 300 caracteres)
  descriptionImage?: string; // Imagem da descrição (JPG/PNG, 5MB max, 800x600px recomendado)
  netWeight: LocalizedText;
  nutritionalInfo?: LocalizedText; // URLs das imagens das tabelas nutricionais por idioma
  ingredients: LocalizedText;
  allergens: LocalizedText;
  warningText: LocalizedText;
  warningImage?: string;
  recipe?: Recipe;
  assemblySteps: AssemblyStep[];
  manufacturer: Manufacturer;
  qrCode?: string;
  createdAt?: Date;
  updatedAt?: Date;
}