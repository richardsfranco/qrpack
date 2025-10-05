import { Mail, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface ContactsTabProps {
  formData: any;
  handleInputChange: (field: string, value: string) => void;
}

export function ContactsTab({ formData, handleInputChange }: ContactsTabProps) {
  const { t } = useTranslation(['companySetup']);

  return (
    <>
      <CardHeader>
        <CardTitle>{t('companySetup:contacts')}</CardTitle>
        <CardDescription>{t('companySetup:contactsDescription')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="contactEmail">
            {t('companySetup:contactEmail')} *
          </Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="contactEmail"
              type="email"
              placeholder={t('companySetup:contactEmailPlaceholder')}
              value={formData.contactEmail}
              onChange={(e) => handleInputChange('contactEmail', e.target.value)}
              className="pl-10"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="supportEmail">
            {t('companySetup:supportEmail')}
          </Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="supportEmail"
              type="email"
              placeholder={t('companySetup:supportEmailPlaceholder')}
              value={formData.supportEmail}
              onChange={(e) => handleInputChange('supportEmail', e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="website">
            {t('companySetup:website')}
          </Label>
          <div className="relative">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="website"
              type="url"
              placeholder={t('companySetup:websitePlaceholder')}
              value={formData.website}
              onChange={(e) => handleInputChange('website', e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </CardContent>
    </>
  );
}