import { useTranslation } from 'react-i18next';
import { LocalizedText } from '@/types/product';

/**
 * Hook personalizado para lidar com textos localizados
 * Padroniza o uso de LocalizedText em toda a aplicação
 */
export function useLocalizedText() {
  const { i18n } = useTranslation();

  /**
   * Extrai o texto no idioma atual de um objeto LocalizedText
   * @param text - Objeto LocalizedText ou string
   * @param fallbackLanguage - Idioma de fallback (padrão: 'pt')
   * @returns String no idioma atual ou fallback
   */
  const getLocalizedText = (
    text: LocalizedText | string | undefined | null,
    fallbackLanguage: keyof LocalizedText = 'pt'
  ): string => {
    // Se for string ou valor nulo/undefined, retorna como está
    if (typeof text === 'string') return text;
    if (!text) return '';

    // Verifica se é um objeto LocalizedText válido
    if (typeof text === 'object' && text !== null) {
      const currentLanguage = i18n.language as keyof LocalizedText;
      
      // Tenta retornar no idioma atual
      if (text[currentLanguage]) {
        return text[currentLanguage];
      }
      
      // Fallback para o idioma especificado
      if (text[fallbackLanguage]) {
        return text[fallbackLanguage];
      }
      
      // Último fallback: primeiro valor disponível
      const availableValues = Object.values(text).filter(Boolean);
      return availableValues[0] || '';
    }

    return '';
  };

  /**
   * Verifica se um valor é um objeto LocalizedText válido
   * @param value - Valor a ser verificado
   * @returns true se for um LocalizedText válido
   */
  const isLocalizedText = (value: any): value is LocalizedText => {
    return (
      typeof value === 'object' &&
      value !== null &&
      typeof value.pt === 'string' &&
      typeof value.en === 'string' &&
      typeof value.es === 'string'
    );
  };

  /**
   * Cria um objeto LocalizedText vazio
   * @returns Objeto LocalizedText com strings vazias
   */
  const createEmptyLocalizedText = (): LocalizedText => ({
    pt: '',
    en: '',
    es: ''
  });

  /**
   * Cria um objeto LocalizedText com o mesmo valor para todos os idiomas
   * @param value - Valor a ser usado para todos os idiomas
   * @returns Objeto LocalizedText
   */
  const createLocalizedText = (value: string): LocalizedText => ({
    pt: value,
    en: value,
    es: value
  });

  /**
   * Atualiza um campo específico de um objeto LocalizedText
   * @param text - Objeto LocalizedText atual
   * @param language - Idioma a ser atualizado
   * @param value - Novo valor
   * @returns Novo objeto LocalizedText atualizado
   */
  const updateLocalizedText = (
    text: LocalizedText,
    language: keyof LocalizedText,
    value: string
  ): LocalizedText => ({
    ...text,
    [language]: value
  });

  /**
   * Verifica se um objeto LocalizedText tem pelo menos um valor preenchido
   * @param text - Objeto LocalizedText
   * @returns true se tiver pelo menos um valor
   */
  const hasLocalizedContent = (text: LocalizedText | undefined | null): boolean => {
    if (!text) return false;
    return Object.values(text).some(value => value && value.trim().length > 0);
  };

  return {
    getLocalizedText,
    isLocalizedText,
    createEmptyLocalizedText,
    createLocalizedText,
    updateLocalizedText,
    hasLocalizedContent,
    currentLanguage: i18n.language as keyof LocalizedText
  };
}