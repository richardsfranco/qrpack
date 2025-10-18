import { useState, useEffect } from 'react';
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
import { useAuth } from '@/contexts/AuthContext';
import { companyService } from '@/services/companyService';

export default function CompanySetup() {
  const { t } = useTranslation(['companySetup', 'common']);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [existingCompanyId, setExistingCompanyId] = useState<string | null>(null);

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

  useEffect(() => {
    const loadExisting = async () => {
      if (!user?.id) return;
      try {
        const { company, error } = await companyService.getCurrentUserCompany(user.id);
        if (error) {
          console.error('Erro ao carregar empresa atual:', error);
          return;
        }
        if (company) {
          const uiPlanMap = {
            free: 'starter',
            basic: 'basic',
            premium: 'pro',
            enterprise: 'enterprise',
          } as const;

          setExistingCompanyId(company.id);
          setFormData(prev => ({
            ...prev,
            name: company.name || '',
            taxId: company.tax_id || '',
            logo: company.logo_url || '',
            website: company.website || '',
            contactEmail: company.email || '',
            zipCode: company.address?.zipCode || '',
            street: company.address?.street || '',
            number: company.address?.number || '',
            complement: company.address?.complement || '',
            city: company.address?.city || '',
            state: company.address?.state || '',
            country: company.address?.country || prev.country,
            plan: uiPlanMap[(company.plan as 'free'|'basic'|'premium'|'enterprise') || 'free']
          }));
        }
      } catch (err) {
        console.error('Erro ao pré-carregar empresa:', err);
      }
    };
    loadExisting();
  }, [user?.id]);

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

    try {
      if (!user?.id) {
        toast({
          title: t('common:error'),
          description: t('common:unauthenticated'),
          variant: 'destructive'
        });
        setLoading(false);
        return;
      }

      const planMap = {
        starter: 'free',
        basic: 'basic',
        pro: 'premium',
        enterprise: 'enterprise'
      } as const;

      const dbPlan = planMap[formData.plan as keyof typeof planMap] || 'free';

      const payload = {
        name: formData.name,
        taxId: formData.taxId.replace(/\D/g, ''),
        email: formData.contactEmail,
        phone: undefined,
        website: formData.website,
        address: {
          street: formData.street,
          number: formData.number,
          complement: formData.complement,
          city: formData.city,
          state: formData.state,
          country: formData.country,
          zipCode: formData.zipCode,
        },
        logoUrl: formData.logo || undefined,
        plan: dbPlan
      };

      if (existingCompanyId) {
        const { company: updated, error: updateError } = await companyService.updateCompany(existingCompanyId, user.id, payload);
        if (updateError || !updated) {
          throw new Error(updateError?.message || t('common:serverError'));
        }
        toast({ title: t('common:success'), description: t('common:saved') });
        setFormData(prev => ({
          ...prev,
          name: updated.name || prev.name,
          taxId: updated.tax_id || prev.taxId,
          logo: updated.logo_url || prev.logo,
          website: updated.website || prev.website,
          contactEmail: updated.email || prev.contactEmail,
          zipCode: updated.address?.zipCode || prev.zipCode,
          street: updated.address?.street || prev.street,
          number: updated.address?.number || prev.number,
          complement: updated.address?.complement || prev.complement,
          city: updated.address?.city || prev.city,
          state: updated.address?.state || prev.state,
          country: updated.address?.country || prev.country,
          plan: formData.plan
        }));
      } else {
        const { company, error } = await companyService.createCompany(user.id, payload);
        if (error || !company) {
          throw new Error(error?.message || t('common:serverError'));
        }
        // Preenche o formulário com a empresa criada
        setExistingCompanyId(company.id);
        setFormData(prev => ({
          ...prev,
          name: company.name || prev.name,
          taxId: company.tax_id || prev.taxId,
          logo: company.logo_url || prev.logo,
          website: company.website || prev.website,
          contactEmail: company.email || prev.contactEmail,
          zipCode: company.address?.zipCode || prev.zipCode,
          street: company.address?.street || prev.street,
          number: company.address?.number || prev.number,
          complement: company.address?.complement || prev.complement,
          city: company.address?.city || prev.city,
          state: company.address?.state || prev.state,
          country: company.address?.country || prev.country,
          plan: formData.plan
        }));

        toast({
          title: t('companySetup:companyRegistered'),
          description: t('companySetup:welcomeToDashboard'),
        });
        navigate('/dashboard');
      }
    } catch (err: any) {
      console.error('Erro ao cadastrar/atualizar empresa:', err);
      toast({
        title: t('common:error'),
        description: err?.message || t('common:serverError'),
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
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
                      formatTaxId={formatTaxId}
                    />
                  </TabsContent>

                  <TabsContent value="address">
                    <AddressTab
                      formData={formData}
                      handleInputChange={handleInputChange}
                      formatZipCode={formatZipCode}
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