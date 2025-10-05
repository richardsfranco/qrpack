import React, { useState } from 'react';
import { Upload, X, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { LocalizedText } from '@/types/product';

interface MultiLanguageImageUploadProps {
  label: string;
  value: LocalizedText;
  onChange: (value: LocalizedText) => void;
  required?: boolean;
}

export function MultiLanguageImageUpload({
  label,
  value,
  onChange,
  required = false
}: MultiLanguageImageUploadProps) {
  const { t } = useTranslation();
  const [previews, setPreviews] = useState<LocalizedText>(value || { pt: '', en: '', es: '' });
  
  const handleFileChange = (lang: 'pt' | 'en' | 'es', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const newPreviews = { ...previews, [lang]: result };
        setPreviews(newPreviews);
        onChange(newPreviews);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleRemove = (lang: 'pt' | 'en' | 'es') => {
    const newPreviews = { ...previews, [lang]: '' };
    setPreviews(newPreviews);
    onChange(newPreviews);
  };
  
  const languages = [
    { code: 'pt' as const, label: 'PT' },
    { code: 'en' as const, label: 'EN' },
    { code: 'es' as const, label: 'ES' }
  ];
  
  return (
    <div className="space-y-3">
      <Label className="text-sm font-semibold text-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {languages.map(({ code, label: langLabel }) => (
          <div key={code} className="space-y-1">
            <span className="text-xs text-muted-foreground font-medium">{langLabel}</span>
            
            {previews[code] ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative rounded-lg overflow-hidden bg-gradient-card p-2 shadow-md"
              >
                <img
                  src={previews[code]}
                  alt={`Preview ${langLabel}`}
                  className="w-full h-32 object-cover rounded-md"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute top-3 right-3 h-6 w-6 p-0"
                  onClick={() => handleRemove(code)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </motion.div>
            ) : (
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(code, e)}
                  className="hidden"
                  required={required}
                />
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg bg-gradient-card hover:bg-muted transition-colors"
                >
                  <Upload className="h-6 w-6 text-muted-foreground mb-2" />
                  <span className="text-xs text-muted-foreground">{t('common:upload')}</span>
                </motion.div>
              </label>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}