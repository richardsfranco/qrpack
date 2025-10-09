import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { ToggleLeft, ToggleRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Product as LocalProduct, LocalizedText } from '@/types/product';
import { Company } from '@/types/company';
import { MultiLanguageInput } from '@/components/product/MultiLanguageInput';

interface ManufacturerTabProps {
  formData: Partial<LocalProduct>;
  setFormData: (data: Partial<LocalProduct>) => void;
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
  const { t } = useTranslation(['productForm', 'common']);

  const handleManufacturerChange = (field: string, value: string | LocalizedText) => {
    setFormData({
      ...formData,
      manufacturer: {
        ...formData.manufacturer,
        [field]: value,
        isCompanyData: useCompanyData
      }
    });

    if (validateField) {
      if (field === 'name') {
        validateField('manufacturer.name', value);
      } else if (field === 'taxId') {
        validateField('manufacturer.taxId', value);
      } else if (field === 'address') {
        validateField('manufacturer.address', value);
      } else if (field === 'website') {
        validateField('manufacturer.website', value);
      }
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
            <p><strong>{t('productForm:companyName')}:</strong> {companyData.name}</p>
            <p><strong>{t('productForm:taxId')}:</strong> {companyData.taxId}</p>
            <p><strong>{t('productForm:address')}:</strong> {`${companyData.street}, ${companyData.number}`}</p>
            <p><strong>{t('productForm:website')}:</strong> {companyData.website}</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-4">
              <MultiLanguageInput
                label={t('productForm:companyName')}
                value={formData.manufacturer?.name || { pt: '', en: '', es: '' }}
                onChange={(value) => handleManufacturerChange('name', value)}
                error={getFieldError?.('manufacturer.name')}
              />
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
            <MultiLanguageInput
              label={t('productForm:address')}
              value={formData.manufacturer?.address || { pt: '', en: '', es: '' }}
              onChange={(value) => handleManufacturerChange('address', value)}
              error={getFieldError?.('manufacturer.address')}
            />
            <MultiLanguageInput
              label={t('productForm:website')}
              value={formData.manufacturer?.website || { pt: '', en: '', es: '' }}
              onChange={(value) => handleManufacturerChange('website', value)}
              error={getFieldError?.('manufacturer.website')}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}