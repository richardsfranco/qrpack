// Arquivo de definições de traduções consolidado
// Este arquivo define os tipos e estruturas para o sistema de traduções

// Definição dos tipos de tradução
export type TranslationNamespace = 
  | 'common'
  | 'productForm'
  | 'login'
  | 'register'
  | 'companySetup'
  | 'productList'
  | 'dashboard'
  | 'productDetail'
  | 'admin';

export type SupportedLanguage = 'pt' | 'en' | 'es';

// Definição de tipos para as traduções
export interface TranslationResource {
  [key: string]: string | TranslationResource;
}

export interface LanguageResources {
  common: TranslationResource;
  productForm: TranslationResource;
  login: TranslationResource;
  register: TranslationResource;
  companySetup: TranslationResource;
  productList: TranslationResource;
  dashboard: TranslationResource;
  productDetail: TranslationResource;
  admin: TranslationResource;
}

export interface AllTranslations {
  pt: LanguageResources;
  en: LanguageResources;
  es: LanguageResources;
}

// Constantes para validação
export const NAMESPACES: readonly TranslationNamespace[] = [
  'common',
  'productForm',
  'login',
  'register',
  'companySetup',
  'productList',
  'dashboard',
  'productDetail',
  'admin',
] as const;

export const LANGUAGES: readonly SupportedLanguage[] = ['pt', 'en', 'es'] as const;

// Função utilitária para verificar se um namespace é válido
export function isValidNamespace(namespace: string): namespace is TranslationNamespace {
  return NAMESPACES.includes(namespace as TranslationNamespace);
}

// Função utilitária para verificar se um idioma é suportado
export function isValidLanguage(language: string): language is SupportedLanguage {
  return LANGUAGES.includes(language as SupportedLanguage);
}

// Tipos para uso em hooks e componentes
export type TranslationKey<T extends TranslationNamespace> = string;

// Interface para o contexto de tradução
export interface TranslationContext {
  language: SupportedLanguage;
  setLanguage: (language: SupportedLanguage) => void;
  t: (namespace: TranslationNamespace, key: string, fallback?: string) => string;
}

// Configuração de namespaces disponíveis (duplicação das constantes para compatibilidade)
export const availableNamespaces: TranslationNamespace[] = [...NAMESPACES];

// Configuração de idiomas suportados (duplicação das constantes para compatibilidade)
export const supportedLanguages: SupportedLanguage[] = [...LANGUAGES];