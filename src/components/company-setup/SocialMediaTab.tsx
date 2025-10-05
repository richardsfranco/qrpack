import { Facebook, Instagram, Linkedin, Twitter } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface SocialMediaTabProps {
  formData: any;
  handleInputChange: (field: string, value: string) => void;
}

export function SocialMediaTab({ formData, handleInputChange }: SocialMediaTabProps) {
  const { t } = useTranslation(['companySetup']);

  return (
    <>
      <CardHeader>
        <CardTitle>{t('companySetup:socialMedia')}</CardTitle>
        <CardDescription>{t('companySetup:socialMediaDescription')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="facebook">
            {t('companySetup:facebook')}
          </Label>
          <div className="relative">
            <Facebook className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="facebook"
              placeholder={t('companySetup:facebookPlaceholder')}
              value={formData.facebook}
              onChange={(e) => handleInputChange('facebook', e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="instagram">
            {t('companySetup:instagram')}
          </Label>
          <div className="relative">
            <Instagram className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="instagram"
              placeholder={t('companySetup:instagramPlaceholder')}
              value={formData.instagram}
              onChange={(e) => handleInputChange('instagram', e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="linkedin">
            {t('companySetup:linkedin')}
          </Label>
          <div className="relative">
            <Linkedin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="linkedin"
              placeholder={t('companySetup:linkedinPlaceholder')}
              value={formData.linkedin}
              onChange={(e) => handleInputChange('linkedin', e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="twitter">
            {t('companySetup:twitter')}
          </Label>
          <div className="relative">
            <Twitter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="twitter"
              placeholder={t('companySetup:twitterPlaceholder')}
              value={formData.twitter}
              onChange={(e) => handleInputChange('twitter', e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </CardContent>
    </>
  );
}