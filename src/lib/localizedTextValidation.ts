import { LocalizedText } from '@/types/product';

/**
 * Utilitários para validação de LocalizedText em desenvolvimento
 */

/**
 * Verifica se um valor é um objeto LocalizedText
 */
export function isLocalizedTextObject(value: any): value is LocalizedText {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof value.pt === 'string' &&
    typeof value.en === 'string' &&
    typeof value.es === 'string'
  );
}

/**
 * Hook de desenvolvimento para validar LocalizedText em componentes
 */
export function useLocalizedTextValidation() {
  if (process.env.NODE_ENV !== 'development') {
    return {
      validateRender: () => {},
      validateProp: () => {},
    };
  }

  const validateRender = (value: any, componentName?: string) => {
    if (isLocalizedTextObject(value)) {
      console.error(
        `⚠️ LocalizedText Validation Error in ${componentName || 'Component'}: `,
        'Attempting to render LocalizedText object directly.',
        'Use useLocalizedText().getLocalizedText() instead.',
        'Object:', value
      );
    }
  };

  const validateProp = (propName: string, value: any, componentName?: string) => {
    if (isLocalizedTextObject(value)) {
      console.warn(
        `⚠️ LocalizedText Validation Warning in ${componentName || 'Component'}: `,
        `Prop "${propName}" contains LocalizedText object.`,
        'Make sure this is intentional and not being rendered directly.',
        'Object:', value
      );
    }
  };

  return {
    validateRender,
    validateProp,
  };
}

/**
 * Função utilitária para validar objetos LocalizedText em formulários
 */
export function validateLocalizedTextForm(
  formData: Record<string, any>,
  fieldName: string
): string[] {
  const errors: string[] = [];
  const value = formData[fieldName];

  if (!value) return errors;

  if (isLocalizedTextObject(value)) {
    // Verifica se pelo menos um idioma está preenchido
    const hasContent = Object.values(value).some(
      (text) => typeof text === 'string' && text.trim().length > 0
    );

    if (!hasContent) {
      errors.push(`Campo ${fieldName} deve ter pelo menos um idioma preenchido`);
    }

    // Verifica se todos os idiomas obrigatórios estão preenchidos
    if (!value.pt || value.pt.trim().length === 0) {
      errors.push(`Campo ${fieldName} deve ter o texto em português preenchido`);
    }
  }

  return errors;
}

/**
 * Middleware para interceptar erros de renderização de LocalizedText
 */
export function setupLocalizedTextErrorHandler() {
  if (process.env.NODE_ENV !== 'development') return;

  // Intercepta erros do React
  const originalError = console.error;
  console.error = (...args) => {
    const message = args[0];
    if (
      typeof message === 'string' &&
      message.includes('Objects are not valid as a React child') &&
      message.includes('{pt, en, es}')
    ) {
      console.error(
        '🚨 LocalizedText Error Detected!',
        'You are trying to render a LocalizedText object directly.',
        'Solution: Use useLocalizedText().getLocalizedText(yourObject) to extract the text.',
        '\nOriginal error:'
      );
    }
    originalError.apply(console, args);
  };
}