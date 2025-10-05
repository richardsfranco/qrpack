import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ImageUpload } from '@/components/product/ImageUpload';
import { Product, Manufacturer } from '@/types/product';
import { Company } from '@/types/company';
import { ToggleLeft, ToggleRight } from 'lucide-react';

interface ManufacturerTabProps {
  formData: Partial<Product>;
  setFormData: (data: Partial<Product>) => void;
  companyData: Company;
  useCompanyData: boolean;
  toggleCompanyData: (useCompany: boolean) => void;
}

export function ManufacturerTab({ formData, setFormData, companyData, useCompanyData, toggleCompanyData }: ManufacturerTabProps) {
  const { t } = useTranslation();

  const handleManufacturerChange = (field: keyof Manufacturer, value: any) => {
    setFormData({
      ...formData,
      manufacturer: {
        ...formData.manufacturer,
        [field]: value,
      },
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('productForm:manufacturerData')}</CardTitle>
        <CardDescription>{t('productForm:informationAboutManufacturer')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
          <Label htmlFor="useCompanyData">{t('productForm:useCompanyData')}</Label>
          <Button variant="ghost" size="icon" onClick={() => toggleCompanyData(!useCompanyData)}>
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="manufacturerName">{t('productForm:companyName')}</Label>
                <Input id="manufacturerName" value={formData.manufacturer?.name} onChange={(e) => handleManufacturerChange('name', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="manufacturerTaxId">{t('productForm:taxId')}</Label>
                <Input id="manufacturerTaxId" value={formData.manufacturer?.taxId} onChange={(e) => handleManufacturerChange('taxId', e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="manufacturerAddress">{t('productForm:address')}</Label>
              <Input id="manufacturerAddress" value={formData.manufacturer?.address} onChange={(e) => handleManufacturerChange('address', e.target.value)} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="manufacturerWebsite">{t('productForm:website')}</Label>
                <Input id="manufacturerWebsite" value={formData.manufacturer?.website} onChange={(e) => handleManufacturerChange('website', e.target.value)} />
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