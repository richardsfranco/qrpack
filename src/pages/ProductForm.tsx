import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Save, QrCode, Package, Scale, ChefHat, Utensils, ArrowRight, ArrowLeft, Info, AlertCircle } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { Product as LocalProduct, LocalizedText } from '@/types/product';
import { Company } from '@/types/company';
import { ProductWithTranslations } from '@/services/productService';
import { QRCodeSVG } from 'qrcode.react';
import { useFormValidation } from '@/hooks/useFormValidation';
import { productSchema, validateProduct } from '@/lib/validation';
import { productService } from '@/services/productService';

// Importando os componentes de aba (removido ManufacturerTab)
import { BasicDataTab } from '@/components/product/form/BasicDataTab';
import { LegalInfoTab } from '@/components/product/form/LegalInfoTab';
import { RecipeTab } from '@/components/product/form/RecipeTab';
import { AssemblyTab } from '@/components/product/form/AssemblyTab';

export default function ProductForm() {
  const { t } = useTranslation(['productForm', 'common']);
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [loadingProduct, setLoadingProduct] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  
  // Detectar se está em modo de edição
  const isEditing = Boolean(id);
  
  // Hook de validação
  const {
    errors,
    isValid,
    hasErrors,
    validate,
    validateField,
    clearErrors,
    clearFieldError,
    getFieldError,
  } = useFormValidation({
    schema: productSchema,
    validateOnChange: false,
    validateOnBlur: true,
  });

  const emptyLocalizedText: LocalizedText = { pt: '', en: '', es: '' };
  // Removido 'manufacturer' do tabOrder
  const tabOrder = ['basic', 'legal', 'recipe', 'assembly'];

  const [categories, setCategories] = useState<string[]>([]);

  const [formData, setFormData] = useState<Partial<LocalProduct>>({
    name: emptyLocalizedText,
    category: '',
    productImage: '',
    netWeight: emptyLocalizedText,
    nutritionalInfo: emptyLocalizedText,
    ingredients: emptyLocalizedText,
    allergens: emptyLocalizedText,
    warningText: emptyLocalizedText,
    assemblySteps: [],
    // Removido manufacturer do formData inicial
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
  // Removido useCompanyData pois não é mais necessário

  // Função para carregar dados do produto existente
  const loadProductData = async (productId: string) => {
    setLoadingProduct(true);
    try {
      const { product, error } = await productService.getProductById(productId);
      
      if (error || !product) {
        toast({
          title: t('common:error'),
          description: t('common:productNotFound'),
          variant: "destructive"
        });
        navigate('/products');
        return;
      }

      // Mapear dados do produto para o formulário
      // Como o ProductWithTranslations vem do Supabase, precisamos mapear para a estrutura local
      const productName = product.translations?.find(t => t.language === 'pt')?.name || '';
      const productDescription = product.translations?.find(t => t.language === 'pt')?.description || '';
      
      setFormData({
        id: product.id,
        name: {
          pt: productName,
          en: product.translations?.find(t => t.language === 'en')?.name || '',
          es: product.translations?.find(t => t.language === 'es')?.name || ''
        },
        description: {
          pt: productDescription,
          en: product.translations?.find(t => t.language === 'en')?.description || '',
          es: product.translations?.find(t => t.language === 'es')?.description || ''
        },
        category: product.category || '',
        sku: product.sku || '',
        barcode: product.barcode || '',
        subcategory: product.subcategory || '',
        weight: product.weight || undefined,
        dimensions: product.dimensions ? JSON.parse(product.dimensions) : undefined,
        images: product.images || [],
        videos: product.videos || [],
        documents: product.documents || [],
        productImage: product.images?.[0] || '',
        // Campos que não existem no Supabase mas são necessários para o formulário local
        netWeight: emptyLocalizedText,
        nutritionalInfo: emptyLocalizedText,
        ingredients: emptyLocalizedText,
        allergens: emptyLocalizedText,
        warningText: emptyLocalizedText,
        assemblySteps: [],
        recipe: {
          title: emptyLocalizedText,
          ingredients: emptyLocalizedText,
          instructions: emptyLocalizedText,
        }
      });
    } catch (error) {
      console.error('Erro ao carregar produto:', error);
      toast({
        title: t('common:error'),
        description: t('common:errorLoadingProduct'),
        variant: "destructive"
      });
    } finally {
      setLoadingProduct(false);
    }
  };

  // Carregar dados do produto se estiver editando
  useEffect(() => {
    if (isEditing && id) {
      loadProductData(id);
    }
  }, [isEditing, id]);

  // Carregar categorias do banco para a empresa atual
  useEffect(() => {
    let isMounted = true;
    async function loadCategories() {
      try {
        const { categories, error } = await productService.getCurrentCompanyCategories();
        if (!error && isMounted) {
          setCategories(categories);
        } else if (error) {
          console.error('Erro ao carregar categorias:', error);
        }
      } catch (err) {
        console.error('Erro ao carregar categorias:', err);
      }
    }
    loadCategories();
    return () => { isMounted = false; };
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
    
    // Validação completa do formulário
    const isFormValid = validate(formData);
    
    if (!isFormValid) {
      // Encontrar a primeira aba com erro para navegar até ela
      const errorFields = Object.keys(errors);
      let targetTab = 'basic';
      
      if (errorFields.some(field => field.includes('recipe'))) {
        targetTab = 'recipe';
      } else if (errorFields.some(field => field.includes('assemblySteps'))) {
        targetTab = 'assembly';
      } else if (errorFields.some(field => ['allergens', 'warningText', 'nutritionalInfo'].includes(field))) {
        targetTab = 'legal';
      }
      
      setActiveTab(targetTab);
      toast({ 
        title: t('common:fillAllRequiredFields'), 
        description: t('common:checkFormErrors'), 
        variant: "destructive" 
      });
      return;
    }

    setLoading(true);
    setIsProcessing(true);

    try {
      // Preparar dados para envio
      const productData = {
        name: formData.name?.pt || '',
        description: formData.name?.pt || '',
        category: formData.category || '',
        images: formData.productImage ? [formData.productImage] : [],
        // Adicionar outros campos conforme necessário
      };

      let result;
      let productId;

      if (isEditing && id) {
        // Atualizar produto existente
        result = await productService.updateProduct(id, productData);
        productId = id;
      } else {
        // Criar novo produto
        result = await productService.createProduct(productData);
        productId = result.product?.id;
      }

      if (result.error || !productId) {
        throw new Error(result.error?.message || 'Erro ao salvar produto');
      }

      // Gerar QR Code
      const url = `${window.location.origin}/product/${productId}`;
      setQrCodeUrl(url);
      setShowQRCode(true);
      clearErrors();
      
      toast({ 
        title: isEditing ? t('common:productUpdatedSuccess') : t('common:productCreatedSuccess'), 
        description: t('common:qrCodeGenerated') 
      });

    } catch (error) {
      console.error('Erro ao salvar produto:', error);
      toast({
        title: t('common:error'),
        description: error instanceof Error ? error.message : t('common:errorSavingProduct'),
        variant: "destructive"
      });
    } finally {
      setLoading(false);
      setIsProcessing(false);
    }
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
            {isEditing ? t('productForm:editProduct') : t('productForm:newProduct')}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isEditing ? t('productForm:editPackageSubtitle') : t('productForm:newPackageSubtitle')}
          </p>
          {loadingProduct && (
            <div className="mt-2 text-sm text-muted-foreground">
              {t('common:loading')}...
            </div>
          )}
        </header>

        <form onSubmit={handleSubmit}>
          {/* Alerta de erros de validação */}
          {hasErrors && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Existem erros no formulário:</strong>
                <ul className="mt-2 list-disc list-inside">
                  {Object.entries(errors).map(([field, message]) => (
                    <li key={field} className="text-sm">
                      <strong>{field}:</strong> {message}
                    </li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-muted/50 mb-6">
              <TabsTrigger value="basic" className={getFieldError('name') || getFieldError('category') ? 'border-red-500' : ''}>
                <Package className="mr-2 h-4 w-4" />{t('productForm:basicDataTab')}
              </TabsTrigger>
              <TabsTrigger value="legal" className={getFieldError('allergens') || getFieldError('warningText') ? 'border-red-500' : ''}>
                <Scale className="mr-2 h-4 w-4" />{t('productForm:legalInfoTab')}
              </TabsTrigger>
              <TabsTrigger value="recipe">
                <ChefHat className="mr-2 h-4 w-4" />{t('productForm:recipeTab')}
              </TabsTrigger>
              <TabsTrigger value="assembly">
                <Utensils className="mr-2 h-4 w-4" />{t('productForm:assemblyTab')}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="basic">
              <BasicDataTab 
                formData={formData} 
                setFormData={setFormData} 
                categories={categories} 
                setShowCategoryDialog={setShowCategoryDialog}
                errors={errors}
                validateField={validateField}
                getFieldError={getFieldError}
              />
            </TabsContent>
            <TabsContent value="legal">
              <LegalInfoTab 
                formData={formData} 
                setFormData={setFormData}
                errors={errors}
                validateField={validateField}
                getFieldError={getFieldError}
              />
            </TabsContent>
            <TabsContent value="recipe">
              <RecipeTab 
                formData={formData} 
                setFormData={setFormData}
                errors={errors}
                validateField={validateField}
                getFieldError={getFieldError}
              />
            </TabsContent>
            <TabsContent value="assembly">
              <AssemblyTab 
                formData={formData} 
                setFormData={setFormData}
                errors={errors}
                validateField={validateField}
                getFieldError={getFieldError}
              />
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

          {/* Movido o botão de submit para a aba assembly */}
          {activeTab === 'assembly' && (
            <div className="mt-8 flex justify-end">
              <Button type="submit" size="lg" disabled={loading || isProcessing}>
                {loading ? t('common:saving') : <><Save className="mr-2 h-4 w-4" /> {t('common:saveProduct')}</>}
              </Button>
            </div>
          )}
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
              <Button type="button" variant="secondary" onClick={() => navigate('/products')}>{t('common:close')}</Button>
              <Button type="button" onClick={downloadQRCode}>{t('common:download')}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={showCategoryDialog} onOpenChange={setShowCategoryDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('productForm:addNewCategory')}</DialogTitle>
              <DialogDescription>{t('productForm:addNewCategoryDescription')}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <Input value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder={t('productForm:categoryNamePlaceholder')} />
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