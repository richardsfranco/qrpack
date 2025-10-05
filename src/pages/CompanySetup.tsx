import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';
import { AVAILABLE_PLANS, AVAILABLE_LANGUAGES, COUNTRIES } from '@/types/company';

import { BasicDataTab } from '@/components/company-setup/BasicDataTab';
import { AddressTab } from '@/components/company-setup/AddressTab';
import { ContactsTab } from '@/components/company-setup/ContactsTab';
import { SocialMediaTab } from '@/components/company-setup/SocialMediaTab';
import { PlanTab } from '@/components/company-setup/PlanTab';

export default function CompanySetup() {
  const { t } = useTranslation(['companySetup', 'common']);
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    taxId: '',
    primaryLanguage: 'pt',
    logo: '',
    zipCode: '',
    street: '',
    number: '',
    complement: '',
    city: '',
    state: '',
    country: 'BR',
    contactEmail: '',
    supportEmail: '',
    website: '',
    facebook: '',
    instagram: '',
    linkedin: '',
    twitter: '',
    plan: 'starter'
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = (url: string) => {
    handleInputChange('logo', url);
  };

  const formatTaxId = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (formData.country === 'BR' && numbers.length <= 14) {
      return numbers
        .replace(/(\d{2})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1/$2')
        .replace(/(\d{4})(\d)/, '$1-$2');
    }
    return value;
  };

  const formatZipCode = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (formData.country === 'BR' && numbers.length <= 8) {
      return numbers.replace(/(\d{5})(\d)/, '$1-$2');
    }
    return value;
  };

  const validateRequiredFields = () => {
    const requiredFields = [
      'name', 'taxId', 'primaryLanguage',
      'zipCode', 'street', 'number', 'city', 'state', 'country',
      'contactEmail', 'plan'
    ];
    return requiredFields.every(field => formData[field as keyof typeof formData]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateRequiredFields()) {
      toast({
        title: t('common:requiredFieldsError'),
        description: t('common:fillAllRequiredFields'),
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    setTimeout(() => {
      toast({
        title: t('companySetup:companyRegistered'),
        description: t('companySetup:welcomeToDashboard'),
      });
      navigate('/dashboard');
      setLoading(false);
    }, 1500);
  };

  return (
    <AppLayout>
      <div className="min-h-screen bg-gradient-subtle p-4">
        <TooltipProvider>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-4xl mx-auto"
          >
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", duration: 0.5 }}
                className="inline-flex items-center justify-center bg-gradient-primary p-3 rounded-2xl mb-4 shadow-glow"
              >
                <Package className="h-10 w-10 text-primary-foreground" />
              </motion.div>
              <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                {t('companySetup:companySetup')}
              </h1>
              <p className="text-muted-foreground mt-2">
                {t('companySetup:completeYourProfile')}
              </p>
            </div>

            <Card className="shadow-lg bg-card/95 backdrop-blur">
              <form onSubmit={handleSubmit}>
                <Tabs defaultValue="basic" className="w-full">
                  <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="basic">{t('companySetup:basicData')}</TabsTrigger>
                    <TabsTrigger value="address">{t('companySetup:address')}</TabsTrigger>
                    <TabsTrigger value="contacts">{t('companySetup:contacts')}</TabsTrigger>
                    <TabsTrigger value="social">{t('companySetup:socialMedia')}</TabsTrigger>
                    <TabsTrigger value="plan">{t('companySetup:plan')}</TabsTrigger>
                  </TabsList>

                  <TabsContent value="basic">
                    <BasicDataTab
                      formData={formData}
                      handleInputChange={handleInputChange}
                      handleImageUpload={handleImageUpload}
                      formatTaxId={formatTaxId}
                      AVAILABLE_LANGUAGES={AVAILABLE_LANGUAGES}
                    />
                  </TabsContent>

                  <TabsContent value="address">
                    <AddressTab
                      formData={formData}
                      handleInputChange={handleInputChange}
                      formatZipCode={formatZipCode}
                      COUNTRIES={COUNTRIES}
                    />
                  </TabsContent>

                  <TabsContent value="contacts">
                    <ContactsTab
                      formData={formData}
                      handleInputChange={handleInputChange}
                    />
                  </TabsContent>

                  <TabsContent value="social">
                    <SocialMediaTab
                      formData={formData}
                      handleInputChange={handleInputChange}
                    />
                  </TabsContent>

                  <TabsContent value="plan">
                    <PlanTab
                      formData={formData}
                      handleInputChange={handleInputChange}
                      AVAILABLE_PLANS={AVAILABLE_PLANS}
                    />
                  </TabsContent>
                </Tabs>

                <div className="p-6 pt-0 flex justify-end">
                  <Button type="submit" disabled={loading} className="bg-gradient-primary hover:opacity-90 transition-opacity">
                    {loading ? t('common:saving') : t('companySetup:completeSetup')}
                    {!loading && <Check className="ml-2 h-4 w-4" />}
                  </Button>
                </div>
              </form>
            </Card>
          </motion.div>
        </TooltipProvider>
      </div>
    </AppLayout>
  );
}