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
}

export function ImageUpload({ label, value, onChange, required = false }: ImageUploadProps) {
  const { t } = useTranslation();
  const [preview, setPreview] = useState<string | undefined>(value);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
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
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            required={required}
          />
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-border rounded-lg bg-gradient-card hover:bg-muted transition-colors"
          >
            <Upload className="h-10 w-10 text-muted-foreground mb-3" />
            <span className="text-sm text-muted-foreground">{t('common:clickToUpload')}</span>
            <span className="text-xs text-muted-foreground mt-1">{t('common:fileFormats')}</span>
          </motion.div>
        </label>
      )}
    </div>
  );
}