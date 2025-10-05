import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Save, QrCode, Package, Scale, ChefHat, Settings, Building, ArrowRight, ArrowLeft, Info } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Product, LocalizedText } from '@/types/product';
import { Company } from '@/types/company';
import { QRCodeSVG } from 'qrcode.react';

// Importando os novos componentes de aba
import { BasicDataTab } from '@/components/product/form/BasicDataTab';
import { LegalInfoTab } from '@/components/product/form/LegalInfoTab';
import { RecipeTab } from '@/components/product/form/RecipeTab';
import { AssemblyTab } from '@/components/product/form/AssemblyTab';
import { ManufacturerTab } from '@/components/product/form/ManufacturerTab';

export default function ProductForm() {
  const { t } = useTranslation(['productForm', 'common']);
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');

  const emptyLocalizedText: LocalizedText = { pt: '', en: '', es: '' };
  const tabOrder = ['basic', 'legal', 'recipe', 'assembly', 'manufacturer'];

  const [categories, setCategories] = useState<string[]>([
    'Alimentos', 'Bebidas', 'Suplementos', 'Cosméticos', 'Produtos de Limpeza', 'Eletrônicos', 'Brinquedos', 'Roupas', 'Medicamentos',
  ]);

  const [formData, setFormData] = useState<Partial<Product>>({
    name: emptyLocalizedText,
    category: '',
    productImage: '',
    netWeight: emptyLocalizedText,
    nutritionalInfo: emptyLocalizedText,
    ingredients: emptyLocalizedText,
    allergens: emptyLocalizedText,
    warningText: emptyLocalizedText,
    assemblySteps: [],
    manufacturer: {
      name: '',
      address: '',
      website: '',
      logo: '',
      taxId: '',
      isCompanyData: true
    },
    recipe: {
      title: emptyLocalizedText,
      ingredients: emptyLocalizedText,
      instructions: emptyLocalizedText,
    }
  });

  const [showQRCode, setShowQRCode] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [useCompanyData, setUseCompanyData] = useState(true);

  const companyData: Company = {
    id: '1', name: 'Empresa Exemplo Ltda', taxId: '12.345.678/0001-90', primaryLanguage: 'pt', zipCode: '01234-567', street: 'Rua das Indústrias', number: '123', complement: 'Galpão A', city: 'São Paulo', state: 'SP', country: 'BR', contactEmail: 'contato@empresa.com', supportEmail: 'suporte@empresa.com', website: 'www.empresa.com', plan: 'pro'
  };

  const loadCompanyData = () => {
    const fullAddress = `${companyData.street}, ${companyData.number}${companyData.complement ? ', ' + companyData.complement : ''} - ${companyData.city}, ${companyData.state} - CEP: ${companyData.zipCode}`;
    setFormData(prev => ({ ...prev, manufacturer: { name: companyData.name, address: fullAddress, website: companyData.website || '', logo: '', taxId: companyData.taxId, isCompanyData: true } }));
  };

  const toggleCompanyData = (useCompany: boolean) => {
    setUseCompanyData(useCompany);
    if (useCompany) {
      loadCompanyData();
    } else {
      setFormData(prev => ({ ...prev, manufacturer: { name: '', address: '', website: '', logo: '', taxId: '', isCompanyData: false } }));
    }
  };

  useEffect(() => {
    if (useCompanyData) loadCompanyData();
  }, []);

  const handleAddCategory = () => {
    if (newCategory && !categories.includes(newCategory)) {
      setCategories([...categories, newCategory]);
      setFormData({ ...formData, category: newCategory });
      setNewCategory('');
      setShowCategoryDialog(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.pt || !formData.category) {
      toast({ title: t('common:fillAllRequiredFields'), description: t('common:checkBasicData'), variant: "destructive" });
      setActiveTab('basic');
      return;
    }

    setLoading(true);
    setIsProcessing(true);

    setTimeout(() => {
      const generatedId = Date.now().toString();
      const url = `${window.location.origin}/product/${generatedId}`;
      setQrCodeUrl(url);
      setShowQRCode(true);
      setLoading(false);
      setIsProcessing(false);
      toast({ title: t('common:productCreatedSuccess'), description: t('common:qrCodeGenerated') });
    }, 2000);
  };

  const downloadQRCode = () => {
    const svg = document.querySelector('#qr-code-svg');
    if (svg) {
      const svgData = new XMLSerializer().serializeToString(svg);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        const pngFile = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.download = 'qr-code.png';
        downloadLink.href = pngFile;
        downloadLink.click();
      };
      img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
    }
  };

  const navigateTabs = (direction: 'next' | 'prev') => {
    const currentIndex = tabOrder.indexOf(activeTab);
    const newIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    if (newIndex >= 0 && newIndex < tabOrder.length) {
      setActiveTab(tabOrder[newIndex]);
    }
  };

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center">
            <Package className="mr-3 text-primary" />
            {t('productForm:newProduct')}
          </h1>
          <p className="text-muted-foreground mt-1">{t('productForm:newPackageSubtitle')}</p>
        </header>

        <form onSubmit={handleSubmit}>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-5 bg-muted/50 mb-6">
              <TabsTrigger value="basic"><Package className="mr-2 h-4 w-4" />{t('productForm:basicDataTab')}</TabsTrigger>
              <TabsTrigger value="legal"><Scale className="mr-2 h-4 w-4" />{t('productForm:legalInfoTab')}</TabsTrigger>
              <TabsTrigger value="recipe"><ChefHat className="mr-2 h-4 w-4" />{t('productForm:recipeTab')}</TabsTrigger>
              <TabsTrigger value="assembly"><Settings className="mr-2 h-4 w-4" />{t('productForm:assemblyTab')}</TabsTrigger>
              <TabsTrigger value="manufacturer"><Building className="mr-2 h-4 w-4" />{t('productForm:manufacturerTab')}</TabsTrigger>
            </TabsList>

            <TabsContent value="basic">
              <BasicDataTab formData={formData} setFormData={setFormData} categories={categories} setShowCategoryDialog={setShowCategoryDialog} />
            </TabsContent>
            <TabsContent value="legal">
              <LegalInfoTab formData={formData} setFormData={setFormData} />
            </TabsContent>
            <TabsContent value="recipe">
              <RecipeTab formData={formData} setFormData={setFormData} />
            </TabsContent>
            <TabsContent value="assembly">
              <AssemblyTab formData={formData} setFormData={setFormData} />
            </TabsContent>
            <TabsContent value="manufacturer">
              <ManufacturerTab formData={formData} setFormData={setFormData} companyData={companyData} useCompanyData={useCompanyData} toggleCompanyData={toggleCompanyData} />
            </TabsContent>
          </Tabs>

          <div className="flex justify-between items-center mt-8">
            <Button type="button" variant="outline" onClick={() => navigateTabs('prev')} disabled={tabOrder.indexOf(activeTab) === 0}>
              <ArrowLeft className="mr-2 h-4 w-4" /> {t('common:previous')}
            </Button>
            <div className="flex items-center space-x-2">
              <p className="text-sm text-muted-foreground">{t('common:step')} {tabOrder.indexOf(activeTab) + 1} de {tabOrder.length}</p>
              <Button type="button" variant="outline" onClick={() => navigateTabs('next')} disabled={tabOrder.indexOf(activeTab) === tabOrder.length - 1}>
                {t('common:next')} <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="mt-8 flex justify-end">
            <Button type="submit" size="lg" disabled={loading || isProcessing}>
              {loading ? t('common:saving') : <><Save className="mr-2 h-4 w-4" /> {t('common:saveProduct')}</>}
            </Button>
          </div>
        </form>

        <Dialog open={showQRCode} onOpenChange={setShowQRCode}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center"><QrCode className="mr-2" />{t('common:qrCodeGenerated')}</DialogTitle>
              <DialogDescription>{t('common:qrCodeShareSave')}</DialogDescription>
            </DialogHeader>
            <div className="flex items-center justify-center p-4">
              <QRCodeSVG id="qr-code-svg" value={qrCodeUrl} size={256} />
            </div>
            <DialogFooter className="sm:justify-between">
              <Button type="button" variant="secondary" onClick={() => navigate('/')}>{t('common:close')}</Button>
              <Button type="button" onClick={downloadQRCode}>{t('common:download')}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={showCategoryDialog} onOpenChange={setShowCategoryDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('productForm:addNewCategory')}</DialogTitle>
              <DialogDescription>{t('productForm:enterNewCategoryName')}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <Input value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder={t('productForm:categoryName')} />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCategoryDialog(false)}>{t('common:cancel')}</Button>
              <Button onClick={handleAddCategory}>{t('common:add')}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </motion.div>
    </AppLayout>
  );
}