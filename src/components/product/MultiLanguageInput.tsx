import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { LocalizedText } from '@/types/product';

interface MultiLanguageInputProps {
  label: string;
  value: LocalizedText;
  onChange: (value: LocalizedText) => void;
  type?: 'input' | 'textarea';
  isTextarea?: boolean;
  rows?: number;
  required?: boolean;
  error?: string;
}

export function MultiLanguageInput({
  label,
  value,
  onChange,
  type = 'input',
  isTextarea = false,
  rows = 4,
  required = false,
  error
}: MultiLanguageInputProps) {
  const Component = (type === 'textarea' || isTextarea) ? Textarea : Input;
  
  // Verificar se pelo menos um campo tem valor
  const hasAnyValue = value.pt.trim() || value.en.trim() || value.es.trim();
  
  return (
    <div className="space-y-3">
      <Label className="text-sm font-semibold text-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="space-y-1">
          <span className="text-xs text-muted-foreground font-medium">PT</span>
          <Component
            value={value.pt}
            onChange={(e) => onChange({ ...value, pt: e.target.value })}
            className={`bg-card border-input ${error ? 'border-red-500' : ''}`}
            rows={(type === 'textarea' || isTextarea) ? rows : undefined}
            required={required && !hasAnyValue && !value.en.trim() && !value.es.trim()}
          />
        </div>
        <div className="space-y-1">
          <span className="text-xs text-muted-foreground font-medium">EN</span>
          <Component
            value={value.en}
            onChange={(e) => onChange({ ...value, en: e.target.value })}
            className={`bg-card border-input ${error ? 'border-red-500' : ''}`}
            rows={(type === 'textarea' || isTextarea) ? rows : undefined}
            required={required && !hasAnyValue && !value.pt.trim() && !value.es.trim()}
          />
        </div>
        <div className="space-y-1">
          <span className="text-xs text-muted-foreground font-medium">ES</span>
          <Component
            value={value.es}
            onChange={(e) => onChange({ ...value, es: e.target.value })}
            className={`bg-card border-input ${error ? 'border-red-500' : ''}`}
            rows={(type === 'textarea' || isTextarea) ? rows : undefined}
            required={required && !hasAnyValue && !value.pt.trim() && !value.en.trim()}
          />
        </div>
      </div>
      {error && (
        <p className="text-sm text-red-500 mt-1">{error}</p>
      )}
    </div>
  );
}