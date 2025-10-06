import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ImageUpload } from '@/components/product/ImageUpload';
import { MultiLanguageInput } from '@/components/product/MultiLanguageInput';
import { Product, Manufacturer, LocalizedText } from '@/types/product';
import { Company } from '@/types/company';
import { ToggleLeft, ToggleRight } from 'lucide-react';

interface ManufacturerTabProps {
  formData: Partial<Product>;
  setFormData: (data: Partial<Product>) => void;
  companyData: Company;
  useCompanyData: boolean;
  toggleCompanyData: (useCompany: boolean) => void;
  errors?: Record<string, string>;
  validateField?: (fieldName: string, value: unknown) => boolean;
  getFieldError?: (fieldName: string) => string | undefined;
}

export function ManufacturerTab({ 
  formData, 
  setFormData, 
  companyData, 
  useCompanyData, 
  toggleCompanyData,
  errors,
  validateField,
  getFieldError 
}: ManufacturerTabProps) {
  const { t } = useTranslation();

  const handleManufacturerChange = (field: keyof Manufacturer, value: string | LocalizedText) => {
    const newManufacturer = {
      ...formData.manufacturer,
      [field]: value,
    };
    
    setFormData({
      ...formData,
      manufacturer: newManufacturer,
    });
    
    // Validar campo se a função estiver disponível
    if (validateField) {
      validateField(`manufacturer.${field}`, value);
    }
  };

  const emptyLocalizedText: LocalizedText = { pt: '', en: '', es: '' };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('productForm:manufacturerData')}</CardTitle>
        <CardDescription>{t('productForm:informationAboutManufacturer')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
          <Label htmlFor="useCompanyData">{t('productForm:useCompanyData')}</Label>
          <Button 
            type="button" 
            variant="ghost" 
            size="icon" 
            onClick={() => toggleCompanyData(!useCompanyData)}
          >
            {useCompanyData ? <ToggleRight className="h-6 w-6 text-primary" /> : <ToggleLeft className="h-6 w-6" />}
          </Button>
        </div>

        {useCompanyData ? (
          <div className="space-y-4 p-4 border rounded-lg bg-muted/20">
            <p><strong>{t('productForm:companyName')}:</strong> {companyData.name?.[t('common:currentLanguage')] || companyData.name}</p>
            <p><strong>{t('productForm:taxId')}:</strong> {companyData.taxId}</p>
            <p><strong>{t('productForm:address')}:</strong> {`${companyData.street}, ${companyData.number}`}</p>
            <p><strong>{t('productForm:website')}:</strong> {companyData.website}</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <MultiLanguageInput
                  label={t('productForm:companyName')}
                  value={formData.manufacturer?.name || emptyLocalizedText}
                  onChange={(value) => handleManufacturerChange('name', value)}
                  error={getFieldError?.('manufacturer.name.pt') || getFieldError?.('manufacturer.name.en') || getFieldError?.('manufacturer.name.es')}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="manufacturerTaxId">{t('productForm:taxId')}</Label>
                <Input 
                  id="manufacturerTaxId" 
                  value={formData.manufacturer?.taxId || ''} 
                  onChange={(e) => handleManufacturerChange('taxId', e.target.value)}
                  className={getFieldError?.('manufacturer.taxId') ? 'border-red-500' : ''}
                />
                {getFieldError?.('manufacturer.taxId') && (
                  <p className="text-sm text-red-500 mt-1">{getFieldError('manufacturer.taxId')}</p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <MultiLanguageInput
                label={t('productForm:address')}
                value={formData.manufacturer?.address || emptyLocalizedText}
                onChange={(value) => handleManufacturerChange('address', value)}
                error={getFieldError?.('manufacturer.address.pt') || getFieldError?.('manufacturer.address.en') || getFieldError?.('manufacturer.address.es')}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <MultiLanguageInput
                  label={t('productForm:website')}
                  value={formData.manufacturer?.website || emptyLocalizedText}
                  onChange={(value) => handleManufacturerChange('website', value)}
                  error={getFieldError?.('manufacturer.website.pt') || getFieldError?.('manufacturer.website.en') || getFieldError?.('manufacturer.website.es')}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="manufacturerLogo">{t('productForm:logo')}</Label>
                <ImageUpload value={formData.manufacturer?.logo} onChange={(value) => handleManufacturerChange('logo', value)} />
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}