import { Building, Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ImageUpload } from '@/components/product/ImageUpload';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { AVAILABLE_LANGUAGES } from '@/types/company';

interface BasicDataTabProps {
  formData: any;
  handleInputChange: (field: string, value: string) => void;
  formatTaxId: (value: string) => string;
}

export function BasicDataTab({ formData, handleInputChange, formatTaxId }: BasicDataTabProps) {
  const { t } = useTranslation(['companySetup']);

  return (
    <TooltipProvider>
      <CardHeader>
        <CardTitle>{t('companySetup:basicData')}</CardTitle>
        <CardDescription>{t('companySetup:basicDataDescription')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">
            {t('companySetup:companyName')} *
          </Label>
          <div className="relative">
            <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="name"
              type="text"
              placeholder={t('companySetup:companyNamePlaceholder')}
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className="pl-10"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="taxId" className="flex items-center gap-2">
            {t('companySetup:taxId')} *
            <Tooltip>
              <TooltipTrigger>
                <Info className="h-3 w-3 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent>
                <p>{t('companySetup:taxIdTooltip')}</p>
              </TooltipContent>
            </Tooltip>
          </Label>
          <Input
            id="taxId"
            type="text"
            placeholder={formData.country === 'BR' ? '00.000.000/0000-00' : t('companySetup:taxIdPlaceholder')}
            value={formData.taxId}
            onChange={(e) => handleInputChange('taxId', formatTaxId(e.target.value))}
            maxLength={18}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="primaryLanguage">
            {t('companySetup:primaryLanguage')} *
          </Label>
          <Select
            value={formData.primaryLanguage}
            onValueChange={(value) => handleInputChange('primaryLanguage', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder={t('companySetup:selectLanguage')} />
            </SelectTrigger>
            <SelectContent>
              {AVAILABLE_LANGUAGES.map(lang => (
                <SelectItem key={lang.value} value={lang.value}>
                  {lang.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <ImageUpload
            label={t('companySetup:companyLogo')}
            value={formData.logo}
            onChange={(value) => handleInputChange('logo', value || '')}
            required={false}
          />
          <p className="text-sm text-muted-foreground">
            {t('companySetup:logoRecommendation')}
          </p>
        </div>
      </CardContent>
    </TooltipProvider>
  );
}