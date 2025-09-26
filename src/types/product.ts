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

export interface Product {
  id: string;
  name: LocalizedText;
  category: string;
  productImage?: string;
  netWeight: LocalizedText;
  nutritionalInfo: LocalizedText;
  ingredients: LocalizedText;
  allergens: LocalizedText;
  warningText: LocalizedText;
  warningImage?: string;
  recipe?: Recipe;
  assemblySteps: AssemblyStep[];
  manufacturerName: LocalizedText;
  manufacturerAddress: LocalizedText;
  manufacturerWebsite: LocalizedText;
  qrCode?: string;
  createdAt: Date;
  updatedAt: Date;
}