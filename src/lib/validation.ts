import { z } from 'zod';

// Schema para texto localizado (todos os idiomas obrigatórios)
export const localizedTextSchema = z.object({
  pt: z.string().min(1, 'Campo obrigatório em português'),
  en: z.string().min(1, 'Campo obrigatório em inglês'),
  es: z.string().min(1, 'Campo obrigatório em espanhol'),
});

// Schema para texto localizado onde apenas português é obrigatório
export const localizedTextSchemaPortugueseOnly = z.object({
  pt: z.string().min(1, 'Campo obrigatório em português'),
  en: z.string().optional(),
  es: z.string().optional(),
});

// Schema para texto localizado opcional
export const optionalLocalizedTextSchema = z.object({
  pt: z.string().optional(),
  en: z.string().optional(),
  es: z.string().optional(),
});

// Schema para etapa de montagem
export const assemblyStepSchema = z.object({
  id: z.string().min(1, 'ID é obrigatório'),
  text: optionalLocalizedTextSchema, // Agora opcional
  image: z.string().optional(),
});

// Schema para receita
export const recipeSchema = z.object({
  title: optionalLocalizedTextSchema.optional(), // Agora opcional
  ingredients: optionalLocalizedTextSchema.optional(), // Agora opcional
  instructions: optionalLocalizedTextSchema.optional(), // Agora opcional
  image: z.string().optional(),
});

// Schema para redes sociais
export const socialMediaSchema = z.object({
  instagram: z.string().url('URL inválida').optional().or(z.literal('')),
  facebook: z.string().url('URL inválida').optional().or(z.literal('')),
  twitter: z.string().url('URL inválida').optional().or(z.literal('')),
}).optional();

// Schema para fabricante
export const manufacturerSchema = z.object({
  name: optionalLocalizedTextSchema.optional(), // Agora opcional
  address: optionalLocalizedTextSchema.optional(), // Agora opcional
  website: optionalLocalizedTextSchema.optional(), // Agora opcional
  logo: z.string().optional(),
  taxId: z.string().optional(),
  isCompanyData: z.boolean().optional(),
  socialMedia: socialMediaSchema,
});

// Schema para produto completo
export const productSchema = z.object({
  id: z.string().optional(),
  name: localizedTextSchemaPortugueseOnly, // Apenas português obrigatório
  description: z.string().optional(),
  sku: z.string().optional(),
  barcode: z.string().optional(),
  category: z.string().min(1, 'Categoria é obrigatória'),
  subcategory: z.string().optional(),
  weight: z.number().optional(),
  dimensions: z.object({
    width: z.number().optional(),
    height: z.number().optional(),
    depth: z.number().optional(),
    unit: z.string().optional(),
  }).optional(),
  images: z.array(z.string()).optional(),
  videos: z.array(z.string()).optional(),
  documents: z.array(z.string()).optional(),
  netWeight: optionalLocalizedTextSchema.optional(), // Agora opcional
  nutritionalInfo: optionalLocalizedTextSchema.optional(),
  ingredients: optionalLocalizedTextSchema.optional(), // Agora opcional
  allergens: optionalLocalizedTextSchema.optional(), // Agora opcional
  warningText: optionalLocalizedTextSchema.optional(), // Agora opcional
  recipe: recipeSchema.optional(),
  assemblySteps: z.array(assemblyStepSchema).default([]),
  manufacturer: manufacturerSchema.optional(), // Agora opcional
  qrCode: z.string().optional(),
  metadata: z.record(z.any()).optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

// Schema para validação parcial (usado durante o preenchimento do formulário)
export const partialProductSchema = productSchema.partial();

// Schemas específicos para cada aba do formulário
export const basicDataSchema = z.object({
  name: localizedTextSchemaPortugueseOnly, // Apenas português obrigatório
  description: z.string().optional(),
  sku: z.string().optional(),
  barcode: z.string().optional(),
  category: z.string().min(1, 'Categoria é obrigatória'),
  subcategory: z.string().optional(),
  weight: z.number().optional(),
  dimensions: z.object({
    width: z.number().optional(),
    height: z.number().optional(),
    depth: z.number().optional(),
    unit: z.string().optional(),
  }).optional(),
  images: z.array(z.string()).optional(),
  netWeight: optionalLocalizedTextSchema.optional(), // Agora opcional
  ingredients: optionalLocalizedTextSchema.optional(), // Agora opcional
});

export const manufacturerTabSchema = z.object({
  manufacturer: manufacturerSchema.optional(), // Agora opcional
});

export const legalInfoSchema = z.object({
  allergens: optionalLocalizedTextSchema.optional(), // Agora opcional
  warningText: optionalLocalizedTextSchema.optional(), // Agora opcional
  warningImage: z.string().optional(),
  nutritionalInfo: optionalLocalizedTextSchema.optional(),
});

export const recipeTabSchema = z.object({
  recipe: recipeSchema.optional(),
});

export const assemblyTabSchema = z.object({
  assemblySteps: z.array(assemblyStepSchema).default([]),
});

// Tipos inferidos dos schemas
export type LocalizedTextInput = z.infer<typeof localizedTextSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type PartialProductInput = z.infer<typeof partialProductSchema>;
export type BasicDataInput = z.infer<typeof basicDataSchema>;
export type ManufacturerTabInput = z.infer<typeof manufacturerTabSchema>;
export type LegalInfoInput = z.infer<typeof legalInfoSchema>;
export type RecipeTabInput = z.infer<typeof recipeTabSchema>;
export type AssemblyTabInput = z.infer<typeof assemblyTabSchema>;

// Função utilitária para validar campos específicos
export const validateField = <T>(schema: z.ZodSchema<T>, data: unknown): { success: boolean; errors?: string[] } => {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true };
  }
  return {
    success: false,
    errors: result.error.errors.map(err => err.message),
  };
};

// Função para validar produto completo
export const validateProduct = (data: unknown) => {
  return validateField(productSchema, data);
};

// Função para validar produto parcial
export const validatePartialProduct = (data: unknown) => {
  return validateField(partialProductSchema, data);
};