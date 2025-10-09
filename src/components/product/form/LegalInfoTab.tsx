import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { MultiLanguageInput } from '@/components/product/MultiLanguageInput';
import { MultiLanguageImageUpload } from '@/components/product/MultiLanguageImageUpload';
import { Product as LocalProduct } from '@/types/product';

interface LegalInfoTabProps {
  formData: Partial<LocalProduct>;
  setFormData: (data: Partial<LocalProduct>) => void;
  errors?: Record<string, string>;
  validateField?: (fieldName: string, value: unknown) => boolean;
  getFieldError?: (fieldName: string) => string | undefined;
}

export function LegalInfoTab({ 
  formData, 
  setFormData,
  errors,
  validateField,
  getFieldError 
}: LegalInfoTabProps) {
  const { t } = useTranslation('productForm');

  const handleInputChange = (field: keyof Product, value: LocalizedText) => {
    setFormData({ ...formData, [field]: value });
    
    // Validar campo se a função estiver disponível
    if (validateField) {
      validateField(field, value);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('productForm:legalAndNutritionalInfo')}</CardTitle>
        <CardDescription>{t('productForm:fillInRequiredFields')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <MultiLanguageInput
              label={t('productForm:netWeight')}
              value={formData.netWeight || { pt: '', en: '', es: '' }}
              onChange={(value) => handleInputChange('netWeight', value)}
              error={getFieldError?.('netWeight.pt') || getFieldError?.('netWeight.en') || getFieldError?.('netWeight.es')}
            />
          </div>
          <div className="space-y-3">
            <Label>{t('productForm:nutritionalInfo')}</Label>
            <MultiLanguageImageUpload
              label={t('productForm:nutritionalTablesLabel')}
              value={formData.nutritionalInfo || { pt: '', en: '', es: '' }}
              onChange={(value) => handleInputChange('nutritionalInfo', value)}
            />
          </div>
        </div>

        <div className="space-y-3">
          <MultiLanguageInput
            label={t('productForm:ingredients')}
            value={formData.ingredients || { pt: '', en: '', es: '' }}
            onChange={(value) => handleInputChange('ingredients', value)}
            isTextarea
            rows={6}
            error={getFieldError?.('ingredients.pt') || getFieldError?.('ingredients.en') || getFieldError?.('ingredients.es')}
          />
        </div>

        <div className="space-y-3">
          <MultiLanguageInput
            label={t('productForm:allergens')}
            value={formData.allergens || { pt: '', en: '', es: '' }}
            onChange={(value) => handleInputChange('allergens', value)}
            isTextarea
            rows={4}
            error={getFieldError?.('allergens.pt') || getFieldError?.('allergens.en') || getFieldError?.('allergens.es')}
          />
        </div>

        <div className="space-y-3">
          <MultiLanguageInput
            label={t('productForm:warningText')}
            value={formData.warningText || { pt: '', en: '', es: '' }}
            onChange={(value) => handleInputChange('warningText', value)}
            isTextarea
            rows={4}
            error={getFieldError?.('warningText.pt') || getFieldError?.('warningText.en') || getFieldError?.('warningText.es')}
          />
        </div>
      </CardContent>
    </Card>
  );
}