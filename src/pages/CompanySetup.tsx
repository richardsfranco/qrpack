import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Building, 
  MapPin, 
  Mail, 
  Globe, 
  Share2, 
  Package,
  Check,
  Info
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AppLayout } from '@/components/layout/AppLayout';
import { ImageUpload } from '@/components/product/ImageUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';
import { AVAILABLE_PLANS, AVAILABLE_LANGUAGES, COUNTRIES } from '@/types/company';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

export default function CompanySetup() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    // Basic Data
    name: '',
    taxId: '',
    primaryLanguage: 'pt',
    logo: '', // Novo campo para o logotipo
    
    // Address
    zipCode: '',
    street: '',
    number: '',
    complement: '',
    city: '',
    state: '',
    country: 'BR',
    
    // Contacts
    contactEmail: '',
    supportEmail: '',
    website: '',
    
    // Social Media
    facebook: '',
    instagram: '',
    linkedin: '',
    twitter: '',
    
    // Plan
    plan: 'starter'
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const formatTaxId = (value: string) => {
    // Remove non-numeric characters
    const numbers = value.replace(/\D/g, '');
    
    // Apply CNPJ mask if Brazilian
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
    // Remove non-numeric characters
    const numbers = value.replace(/\D/g, '');
    
    // Apply Brazilian CEP mask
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
        title: t('requiredFieldsError'),
        description: t('fillAllRequiredFields'),
        variant: "destructive"
      });
      return;
    }

    if (!user) {
      toast({
        title: 'Erro de autenticação',
        description: 'Usuário não encontrado. Faça login novamente.',
        variant: "destructive"
      });
      navigate('/');
      return;
    }
    
    setLoading(true);
    
    try {
      // Salvar dados da empresa no Supabase
      const companyData = {
        user_id: user.id,
        name: formData.name,
        tax_id: formData.taxId,
        primary_language: formData.primaryLanguage,
        logo: formData.logo,
        zip_code: formData.zipCode,
        street: formData.street,
        number: formData.number,
        complement: formData.complement,
        city: formData.city,
        state: formData.state,
        country: formData.country,
        contact_email: formData.contactEmail,
        website: formData.website,
        social_media: formData.socialMedia,
        plan: formData.plan,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('companies')
        .insert([companyData])
        .select()
        .single();

      if (error) {
        console.error('Erro ao salvar empresa:', error);
        toast({
          title: 'Erro ao salvar empresa',
          description: 'Não foi possível salvar os dados da empresa. Tente novamente.',
          variant: "destructive"
        });
        return;
      }

      // Atualizar o perfil do usuário com informações da empresa
      const { error: userUpdateError } = await supabase
        .from('user_profiles')
        .upsert({
          user_id: user.id,
          full_name: user.email?.split('@')[0] || '',
          company_name: formData.name,
          company_id: data.id,
          registration_step: 'completed',
          updated_at: new Date().toISOString()
        });

      if (userUpdateError) {
        console.error('Erro ao atualizar perfil do usuário:', userUpdateError);
        // Não bloquear o fluxo se o perfil não for atualizado
      }

      toast({
        title: t('companyRegistered'),
        description: t('welcomeToDashboard'),
      });
      navigate('/dashboard');
      
    } catch (error: any) {
      console.error('Erro durante o cadastro da empresa:', error);
      toast({
        title: 'Erro inesperado',
        description: 'Ocorreu um erro inesperado. Tente novamente.',
        variant: "destructive"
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
              {t('companySetup')}
            </h1>
            <p className="text-muted-foreground mt-2">
              {t('completeYourProfile')}
            </p>
          </div>

          <Card className="shadow-lg bg-card/95 backdrop-blur">
            <form onSubmit={handleSubmit}>
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="basic">{t('basicData')}</TabsTrigger>
                  <TabsTrigger value="address">{t('address')}</TabsTrigger>
                  <TabsTrigger value="contacts">{t('contacts')}</TabsTrigger>
                  <TabsTrigger value="social">{t('socialMedia')}</TabsTrigger>
                  <TabsTrigger value="plan">{t('plan')}</TabsTrigger>
                </TabsList>

                <TabsContent value="basic">
                  <CardHeader>
                    <CardTitle>{t('basicData')}</CardTitle>
                    <CardDescription>{t('basicDataDescription')}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">
                        {t('companyName')} *
                      </Label>
                      <div className="relative">
                        <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="name"
                          type="text"
                          placeholder={t('companyNamePlaceholder')}
                          value={formData.name}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                          className="pl-10"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="taxId" className="flex items-center gap-2">
                        {t('taxId')} *
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-3 w-3 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{t('taxIdTooltip')}</p>
                          </TooltipContent>
                        </Tooltip>
                      </Label>
                      <Input
                        id="taxId"
                        type="text"
                        placeholder={formData.country === 'BR' ? '00.000.000/0000-00' : t('taxIdPlaceholder')}
                        value={formData.taxId}
                        onChange={(e) => handleInputChange('taxId', formatTaxId(e.target.value))}
                        maxLength={18}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="primaryLanguage">
                        {t('primaryLanguage')} *
                      </Label>
                      <Select
                        value={formData.primaryLanguage}
                        onValueChange={(value) => handleInputChange('primaryLanguage', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={t('selectLanguage')} />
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

                    {/* Novo campo para logotipo da empresa */}
                    <div className="space-y-2">
                      <ImageUpload
                        label="Logotipo da Empresa"
                        value={formData.logo}
                        onChange={(value) => handleInputChange('logo', value || '')}
                        required={false}
                      />
                      <p className="text-sm text-muted-foreground">
                        Adicione o logotipo da sua empresa. Recomendamos uma imagem quadrada com pelo menos 200x200 pixels.
                      </p>
                    </div>
                  </CardContent>
                </TabsContent>

                <TabsContent value="address">
                  <CardHeader>
                    <CardTitle>{t('address')}</CardTitle>
                    <CardDescription>{t('addressDescription')}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="zipCode">
                          {t('zipCode')} *
                        </Label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="zipCode"
                            type="text"
                            placeholder={formData.country === 'BR' ? '00000-000' : t('zipCodePlaceholder')}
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
                          {t('country')} *
                        </Label>
                        <Select
                          value={formData.country}
                          onValueChange={(value) => handleInputChange('country', value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={t('selectCountry')} />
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
                        {t('street')} *
                      </Label>
                      <Input
                        id="street"
                        type="text"
                        placeholder={t('streetPlaceholder')}
                        value={formData.street}
                        onChange={(e) => handleInputChange('street', e.target.value)}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="number">
                          {t('number')} *
                        </Label>
                        <Input
                          id="number"
                          type="text"
                          placeholder={t('numberPlaceholder')}
                          value={formData.number}
                          onChange={(e) => handleInputChange('number', e.target.value)}
                          required
                        />
                      </div>

                      <div className="space-y-2 col-span-2">
                        <Label htmlFor="complement">
                          {t('complement')}
                        </Label>
                        <Input
                          id="complement"
                          type="text"
                          placeholder={t('complementPlaceholder')}
                          value={formData.complement}
                          onChange={(e) => handleInputChange('complement', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="city">
                          {t('city')} *
                        </Label>
                        <Input
                          id="city"
                          type="text"
                          placeholder={t('cityPlaceholder')}
                          value={formData.city}
                          onChange={(e) => handleInputChange('city', e.target.value)}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="state">
                          {t('state')} *
                        </Label>
                        <Input
                          id="state"
                          type="text"
                          placeholder={t('statePlaceholder')}
                          value={formData.state}
                          onChange={(e) => handleInputChange('state', e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  </CardContent>
                </TabsContent>

                <TabsContent value="contacts">
                  <CardHeader>
                    <CardTitle>{t('contacts')}</CardTitle>
                    <CardDescription>{t('contactsDescription')}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="contactEmail">
                        {t('contactEmail')} *
                      </Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="contactEmail"
                          type="email"
                          placeholder={t('contactEmailPlaceholder')}
                          value={formData.contactEmail}
                          onChange={(e) => handleInputChange('contactEmail', e.target.value)}
                          className="pl-10"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="supportEmail">
                        {t('supportEmail')}
                      </Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="supportEmail"
                          type="email"
                          placeholder={t('supportEmailPlaceholder')}
                          value={formData.supportEmail}
                          onChange={(e) => handleInputChange('supportEmail', e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="website">
                        {t('website')}
                      </Label>
                      <div className="relative">
                        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="website"
                          type="url"
                          placeholder={t('websitePlaceholder')}
                          value={formData.website}
                          onChange={(e) => handleInputChange('website', e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>
                  </CardContent>
                </TabsContent>

                <TabsContent value="social">
                  <CardHeader>
                    <CardTitle>{t('socialMedia')}</CardTitle>
                    <CardDescription>{t('socialMediaDescription')}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="facebook">Facebook</Label>
                      <div className="relative">
                        <Share2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="facebook"
                          type="url"
                          placeholder="https://facebook.com/suaempresa"
                          value={formData.facebook}
                          onChange={(e) => handleInputChange('facebook', e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="instagram">Instagram</Label>
                      <div className="relative">
                        <Share2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="instagram"
                          type="url"
                          placeholder="https://instagram.com/suaempresa"
                          value={formData.instagram}
                          onChange={(e) => handleInputChange('instagram', e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="linkedin">LinkedIn</Label>
                      <div className="relative">
                        <Share2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="linkedin"
                          type="url"
                          placeholder="https://linkedin.com/company/suaempresa"
                          value={formData.linkedin}
                          onChange={(e) => handleInputChange('linkedin', e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="twitter">Twitter</Label>
                      <div className="relative">
                        <Share2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="twitter"
                          type="url"
                          placeholder="https://twitter.com/suaempresa"
                          value={formData.twitter}
                          onChange={(e) => handleInputChange('twitter', e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>
                  </CardContent>
                </TabsContent>

                <TabsContent value="plan">
                  <CardHeader>
                    <CardTitle>{t('currentPlan')}</CardTitle>
                    <CardDescription>{t('currentPlanDescription')}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="plan">
                        {t('selectPlan')} *
                      </Label>
                      <Select
                        value={formData.plan}
                        onValueChange={(value) => handleInputChange('plan', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={t('selectPlan')} />
                        </SelectTrigger>
                        <SelectContent>
                          {AVAILABLE_PLANS.map(plan => (
                            <SelectItem key={plan.value} value={plan.value}>
                              {plan.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                      <h4 className="font-semibold text-sm">{t('planFeatures')}</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {formData.plan === 'starter' && (
                          <>
                            <li className="flex items-center gap-2">
                              <Check className="h-3 w-3 text-primary" />
                              {t('starterFeature1')}
                            </li>
                            <li className="flex items-center gap-2">
                              <Check className="h-3 w-3 text-primary" />
                              {t('starterFeature2')}
                            </li>
                          </>
                        )}
                        {formData.plan === 'basic' && (
                          <>
                            <li className="flex items-center gap-2">
                              <Check className="h-3 w-3 text-primary" />
                              {t('basicFeature1')}
                            </li>
                            <li className="flex items-center gap-2">
                              <Check className="h-3 w-3 text-primary" />
                              {t('basicFeature2')}
                            </li>
                            <li className="flex items-center gap-2">
                              <Check className="h-3 w-3 text-primary" />
                              {t('basicFeature3')}
                            </li>
                          </>
                        )}
                        {formData.plan === 'pro' && (
                          <>
                            <li className="flex items-center gap-2">
                              <Check className="h-3 w-3 text-primary" />
                              {t('proFeature1')}
                            </li>
                            <li className="flex items-center gap-2">
                              <Check className="h-3 w-3 text-primary" />
                              {t('proFeature2')}
                            </li>
                            <li className="flex items-center gap-2">
                              <Check className="h-3 w-3 text-primary" />
                              {t('proFeature3')}
                            </li>
                            <li className="flex items-center gap-2">
                              <Check className="h-3 w-3 text-primary" />
                              {t('proFeature4')}
                            </li>
                          </>
                        )}
                        {formData.plan === 'enterprise' && (
                          <>
                            <li className="flex items-center gap-2">
                              <Check className="h-3 w-3 text-primary" />
                              {t('enterpriseFeature1')}
                            </li>
                            <li className="flex items-center gap-2">
                              <Check className="h-3 w-3 text-primary" />
                              {t('enterpriseFeature2')}
                            </li>
                            <li className="flex items-center gap-2">
                              <Check className="h-3 w-3 text-primary" />
                              {t('enterpriseFeature3')}
                            </li>
                            <li className="flex items-center gap-2">
                              <Check className="h-3 w-3 text-primary" />
                              {t('enterpriseFeature4')}
                            </li>
                          </>
                        )}
                      </ul>
                    </div>
                  </CardContent>
                </TabsContent>
              </Tabs>

              <CardContent className="pt-6">
                <Button
                  type="submit"
                  className="w-full bg-gradient-primary hover:opacity-90 transition-opacity"
                  disabled={loading}
                >
                  {loading ? t('saving') : t('saveAndContinue')}
                </Button>
              </CardContent>
            </form>
          </Card>
        </motion.div>
      </TooltipProvider>
    </div>
    </AppLayout>
  );
}