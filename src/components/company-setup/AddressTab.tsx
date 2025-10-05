import { MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { COUNTRIES } from '@/types/company';

interface AddressTabProps {
  formData: any;
  handleInputChange: (field: string, value: string) => void;
  formatZipCode: (value: string) => string;
}

export function AddressTab({ formData, handleInputChange, formatZipCode }: AddressTabProps) {
  const { t } = useTranslation(['companySetup']);

  return (
    <>
      <CardHeader>
        <CardTitle>{t('companySetup:address')}</CardTitle>
        <CardDescription>{t('companySetup:addressDescription')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="zipCode">
              {t('companySetup:zipCode')} *
            </Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="zipCode"
                type="text"
                placeholder={formData.country === 'BR' ? '00000-000' : t('companySetup:zipCodePlaceholder')}
                value={formData.zipCode}
                onChange={(e) => handleInputChange('zipCode', formatZipCode(e.target.value))}
                className="pl-10"
                maxLength={10}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="country">
              {t('companySetup:country')} *
            </Label>
            <Select
              value={formData.country}
              onValueChange={(value) => handleInputChange('country', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder={t('companySetup:selectCountry')} />
              </SelectTrigger>
              <SelectContent>
                {COUNTRIES.map(country => (
                  <SelectItem key={country.value} value={country.value}>
                    {country.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="street">
            {t('companySetup:street')} *
          </Label>
          <Input
            id="street"
            type="text"
            placeholder={t('companySetup:streetPlaceholder')}
            value={formData.street}
            onChange={(e) => handleInputChange('street', e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="number">
              {t('companySetup:number')} *
            </Label>
            <Input
              id="number"
              type="text"
              placeholder={t('companySetup:numberPlaceholder')}
              value={formData.number}
              onChange={(e) => handleInputChange('number', e.target.value)}
              required
            />
          </div>

          <div className="space-y-2 col-span-2">
            <Label htmlFor="complement">
              {t('companySetup:complement')}
            </Label>
            <Input
              id="complement"
              type="text"
              placeholder={t('companySetup:complementPlaceholder')}
              value={formData.complement}
              onChange={(e) => handleInputChange('complement', e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="city">
              {t('companySetup:city')} *
            </Label>
            <Input
              id="city"
              type="text"
              placeholder={t('companySetup:cityPlaceholder')}
              value={formData.city}
              onChange={(e) => handleInputChange('city', e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="state">
              {t('companySetup:state')} *
            </Label>
            <Input
              id="state"
              type="text"
              placeholder={t('companySetup:statePlaceholder')}
              value={formData.state}
              onChange={(e) => handleInputChange('state', e.target.value)}
              required
            />
          </div>
        </div>
      </CardContent>
    </>
  );
}