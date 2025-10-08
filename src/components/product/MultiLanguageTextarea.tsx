import React from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { LocalizedText } from '@/types/product';
import { useTranslation } from 'react-i18next';

interface MultiLanguageTextareaProps {
  label: string;
  value: LocalizedText;
  onChange: (value: LocalizedText) => void;
  maxLength?: number;
  rows?: number;
  required?: boolean;
  error?: string;
  placeholder?: string;
}

export function MultiLanguageTextarea({
  label,
  value,
  onChange,
  maxLength = 300,
  rows = 4,
  required = false,
  error,
  placeholder
}: MultiLanguageTextareaProps) {
  const { t } = useTranslation('productForm');
  
  // Verificar se pelo menos um campo tem valor
  const hasAnyValue = value.pt.trim() || value.en.trim() || value.es.trim();
  
  const languages = [
    { code: 'pt', label: 'PT' },
    { code: 'en', label: 'EN' },
    { code: 'es', label: 'ES' }
  ] as const;

  return (
    <div className="space-y-3">
      <Label className="text-sm font-semibold text-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {languages.map(({ code, label: langLabel }) => (
          <div key={code} className="space-y-2">
            <span className="text-xs text-muted-foreground font-medium">
              {langLabel}
            </span>
            <Textarea
              value={value[code]}
              onChange={(e) => onChange({ ...value, [code]: e.target.value })}
              className={`bg-card border-input resize-none ${error ? 'border-red-500' : ''}`}
              rows={rows}
              maxLength={maxLength}
              placeholder={placeholder}
              required={required && !hasAnyValue && 
                languages.filter(l => l.code !== code).every(l => !value[l.code].trim())
              }
            />
          </div>
        ))}
      </div>
      {error && (
        <p className="text-sm text-red-500 mt-1">{error}</p>
      )}
    </div>
  );
}