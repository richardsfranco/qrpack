import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { MultiLanguageInput } from '@/components/product/MultiLanguageInput';
import { MultiLanguageImageUpload } from '@/components/product/MultiLanguageImageUpload';
import { Product } from '@/types/product';

interface LegalInfoTabProps {
  formData: Partial<Product>;
  setFormData: (data: Partial<Product>) => void;
}

export function LegalInfoTab({ formData, setFormData }: LegalInfoTabProps) {
  const { t } = useTranslation('productForm');

  const handleInputChange = (field: keyof Product, value: any) => {
    setFormData({ ...formData, [field]: value });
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
            <Label>{t('productForm:netWeight')}</Label>
            <MultiLanguageInput
              value={formData.netWeight}
              onChange={(value) => handleInputChange('netWeight', value)}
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
          <Label className="text-base font-semibold">{t('productForm:ingredients')}</Label>
          <MultiLanguageInput
            value={formData.ingredients}
            onChange={(value) => handleInputChange('ingredients', value)}
            isTextarea
            rows={6}
          />
        </div>

        <div className="space-y-3">
          <Label className="text-base font-semibold">{t('productForm:allergens')}</Label>
          <MultiLanguageInput
            value={formData.allergens}
            onChange={(value) => handleInputChange('allergens', value)}
            isTextarea
            rows={4}
          />
        </div>

        <div className="space-y-3">
          <Label className="text-base font-semibold">{t('productForm:warningText')}</Label>
          <MultiLanguageInput
            value={formData.warningText}
            onChange={(value) => handleInputChange('warningText', value)}
            isTextarea
            rows={4}
          />
        </div>
      </CardContent>
    </Card>
  );
}