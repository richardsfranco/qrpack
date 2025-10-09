import { useState, useCallback, useMemo } from 'react';
import { z } from 'zod';

export interface ValidationError {
  field: string;
  message: string;
}

export interface UseFormValidationOptions<T> {
  schema: z.ZodType<T>;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
}

export interface UseFormValidationReturn<T> {
  errors: Record<string, string>;
  isValid: boolean;
  hasErrors: boolean;
  validate: (data: unknown) => boolean;
  validateField: (fieldName: string, value: unknown) => boolean;
  clearErrors: () => void;
  clearFieldError: (fieldName: string) => void;
  getFieldError: (fieldName: string) => string | undefined;
  setFieldError: (fieldName: string, message: string) => void;
}

export function useFormValidation<T>({
  schema,
  validateOnChange = false,
  validateOnBlur = true,
}: UseFormValidationOptions<T>): UseFormValidationReturn<T> {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  const clearFieldError = useCallback((fieldName: string) => {
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[fieldName];
      return newErrors;
    });
  }, []);

  const setFieldError = useCallback((fieldName: string, message: string) => {
    setErrors(prev => ({
      ...prev,
      [fieldName]: message,
    }));
  }, []);

  const getFieldError = useCallback((fieldName: string) => {
    return errors[fieldName];
  }, [errors]);

  const validateField = useCallback((fieldName: string, value: unknown): boolean => {
    try {
      // Cria um objeto temporário com apenas o campo sendo validado
      const fieldData = { [fieldName]: value };
      
      // Tenta validar usando o schema parcial se for um ZodObject
      let partialSchema;
      if ('partial' in schema && typeof schema.partial === 'function') {
        partialSchema = (schema as any).partial();
      } else {
        // Se não for um ZodObject, usa o schema original
        partialSchema = schema;
      }
      
      const result = partialSchema.safeParse(fieldData);
      
      if (result.success) {
        clearFieldError(fieldName);
        return true;
      } else {
        const fieldError = result.error.errors.find((err: any) => 
          err.path.join('.') === fieldName
        );
        if (fieldError) {
          setFieldError(fieldName, fieldError.message);
        }
        return false;
      }
    } catch (error) {
      console.error('Erro na validação do campo:', error);
      return false;
    }
  }, [schema, clearFieldError, setFieldError]);

  const validate = useCallback((data: unknown): boolean => {
    try {
      const result = schema.safeParse(data);
      
      if (result.success) {
        clearErrors();
        return true;
      } else {
        const newErrors: Record<string, string> = {};
        
        result.error.errors.forEach(error => {
          const fieldPath = error.path.join('.');
          if (!newErrors[fieldPath]) {
            newErrors[fieldPath] = error.message;
          }
        });
        
        setErrors(newErrors);
        return false;
      }
    } catch (error) {
      console.error('Erro na validação:', error);
      return false;
    }
  }, [schema, clearErrors]);

  const isValid = useMemo(() => {
    return Object.keys(errors).length === 0;
  }, [errors]);

  const hasErrors = useMemo(() => {
    return Object.keys(errors).length > 0;
  }, [errors]);

  return {
    errors,
    isValid,
    hasErrors,
    validate,
    validateField,
    clearErrors,
    clearFieldError,
    getFieldError,
    setFieldError,
  };
}

// Hook específico para validação de texto localizado
export function useLocalizedTextValidation() {
  const [errors, setErrors] = useState<{
    pt?: string;
    en?: string;
    es?: string;
  }>({});

  const validateLocalizedText = useCallback((
    value: { pt?: string; en?: string; es?: string },
    required = true
  ) => {
    const newErrors: { pt?: string; en?: string; es?: string } = {};

    if (required) {
      if (!value.pt || value.pt.trim() === '') {
        newErrors.pt = 'Campo obrigatório em português';
      }
      if (!value.en || value.en.trim() === '') {
        newErrors.en = 'Campo obrigatório em inglês';
      }
      if (!value.es || value.es.trim() === '') {
        newErrors.es = 'Campo obrigatório em espanhol';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, []);

  const clearLocalizedErrors = useCallback(() => {
    setErrors({});
  }, []);

  const clearLanguageError = useCallback((language: 'pt' | 'en' | 'es') => {
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[language];
      return newErrors;
    });
  }, []);

  return {
    errors,
    validateLocalizedText,
    clearLocalizedErrors,
    clearLanguageError,
    hasErrors: Object.keys(errors).length > 0,
  };
}