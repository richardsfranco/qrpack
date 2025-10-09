import { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

interface ImageUploadProps {
  label: string;
  value?: string;
  onChange: (value: string | undefined) => void;
  required?: boolean;
  acceptedFormats?: string[];
  maxSize?: number; // em MB
  recommendedDimensions?: string;
}

export function ImageUpload({ 
  label, 
  value, 
  onChange, 
  required = false,
  acceptedFormats = ['JPG', 'PNG'],
  maxSize = 5,
  recommendedDimensions = '800x600'
}: ImageUploadProps) {
  const { t } = useTranslation('productForm');
  const [preview, setPreview] = useState<string | undefined>(value);
  const [error, setError] = useState<string>('');
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validar formato
      const fileExtension = file.name.split('.').pop()?.toUpperCase();
      if (!fileExtension || !acceptedFormats.includes(fileExtension)) {
        setError(t('common:invalidImageFormat', { formats: acceptedFormats.join(', ') }));
        return;
      }
      
      // Validar tamanho
      const fileSizeInMB = file.size / (1024 * 1024);
      if (fileSizeInMB > maxSize) {
        setError(t('common:imageTooLarge', { maxSize }));
        return;
      }
      
      // Limpar erro se validações passaram
      setError('');
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPreview(result);
        onChange(result);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleRemove = () => {
    setPreview(undefined);
    onChange(undefined);
    setError('');
  };
  
  return (
    <div className="space-y-2">
      <Label className="text-sm font-semibold text-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      

      
      {preview ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative rounded-lg overflow-hidden bg-gradient-card p-2 shadow-md"
        >
          <img
            src={preview}
            alt="Preview"
            className="w-full h-48 object-cover rounded-md"
          />
          <Button
            type="button"
            variant="destructive"
            size="sm"
            className="absolute top-4 right-4"
            onClick={handleRemove}
          >
            <X className="h-4 w-4" />
          </Button>
        </motion.div>
      ) : (
        <label className="cursor-pointer">
          <input
            type="file"
            accept={acceptedFormats.map(format => `.${format.toLowerCase()}`).join(',')}
            onChange={handleFileChange}
            className="hidden"
            required={required}
          />
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg bg-gradient-card hover:bg-muted transition-colors ${
              error ? 'border-red-500' : 'border-border'
            }`}
          >
            <Upload className="h-10 w-10 text-muted-foreground mb-3" />
            <span className="text-sm text-muted-foreground">{t('common:clickToUpload')}</span>
            <span className="text-xs text-muted-foreground mt-1">
              {t('common:fileFormats')}
            </span>
          </motion.div>
        </label>
      )}
      
      {/* Exibir erro se houver */}
      {error && (
        <p className="text-sm text-red-500 mt-1">{error}</p>
      )}
    </div>
  );
}