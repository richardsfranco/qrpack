import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { 
  Package, 
  AlertTriangle, 
  ChefHat, 
  Factory, 
  Share2, 
  Globe, 
  Weight,
  Info,
  ClipboardList,
  MapPin,
  Link as LinkIcon,
  ChevronRight,
  Building,
  Instagram,
  Facebook,
  Twitter,
  ArrowLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { useLocalizedText } from '@/hooks/useLocalizedText';
import { LocalizedText, Product } from '@/types/product';
import { productService, ProductWithTranslations } from '@/services/productService';
import { LoadingComponent } from '@/components/common/LoadingComponent';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';

export default function PublicProduct() {
  const { id } = useParams();
  const { t, i18n } = useTranslation(['common', 'productForm', 'companySetup']);
  const { toast } = useToast();
  const { getLocalizedText } = useLocalizedText();
  const navigate = useNavigate();
  const location = useLocation();
  const [imageLoading, setImageLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{
    type: 'not_found' | 'network' | 'server' | 'data_corruption' | 'unknown';
    message: string;
    details?: string;
    suggestions: string[];
  } | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  
  // Detectar se é usuário da empresa
  const [isCompanyUser, setIsCompanyUser] = useState(false);
  
  // Helpers de mapeamento (DB -> UI)
  const toLocalized = (value?: string): LocalizedText => ({
    pt: value || '',
    en: value || '',
    es: value || ''
  });

  const stringifyAddress = (addr?: any): string => {
    if (!addr) return '';
    if (typeof addr === 'string') return addr;
    try {
      const parts = [
        addr.street,
        addr.number,
        addr.district,
        addr.city,
        addr.state,
        addr.zip,
        addr.country
      ].filter(Boolean);
      if (parts.length) return parts.join(', ');
      return JSON.stringify(addr);
    } catch {
      return '';
    }
  };

  const normalizeUrl = (url?: string): string => {
    if (!url) return '';
    const u = url.trim();
    if (!u) return '';
    if (/^https?:\/\//i.test(u)) return u;
    if (u.includes('@')) return `mailto:${u}`;
    if (/^\+?[0-9\s-()]{6,}$/.test(u)) return `tel:${u.replace(/\s+/g, '')}`;
    return `https://${u}`;
  };
   
   const mapToUIProduct = (p: ProductWithTranslations): Product => {
    const getTrans = (lang: 'pt' | 'en' | 'es', field: 'name' | 'description') =>
      p.translations?.find(t => t.language === lang)?.[field] || null;

    const namePT = getTrans('pt', 'name') || (p as any).name || '';
    const nameEN = getTrans('en', 'name') || namePT;
    const nameES = getTrans('es', 'name') || namePT;

    const descPT = getTrans('pt', 'description') || (p as any).description || '';
    const descEN = getTrans('en', 'description') || descPT;
    const descES = getTrans('es', 'description') || descPT;

    const weightStr = (p as any).weight ? `${(p as any).weight}g` : '';
    const images = Array.isArray((p as any).images) ? (p as any).images : [];

    const manuf = (p as any).manufacturers || null;
    const comp = (p as any).companies || null;
    const website = (manuf?.website || comp?.website || '') as string;
    const logo = (manuf?.logo_url || comp?.logo_url || undefined) as string | undefined;

    const addressText = stringifyAddress(comp?.address);
    const contact = {
      email: comp?.email || undefined,
      phone: comp?.phone || undefined
    };

    return {
      id: (p as any).id,
      name: { pt: namePT, en: nameEN, es: nameES },
      description: { pt: descPT, en: descEN, es: descES },
      sku: (p as any).sku || undefined,
      barcode: (p as any).barcode || undefined,
      category: (p as any).category || 'Produto',
      subcategory: (p as any).subcategory || undefined,
      weight: (p as any).weight || undefined,
      dimensions: undefined,
      images,
      videos: Array.isArray((p as any).videos) ? (p as any).videos : [],
      documents: Array.isArray((p as any).documents) ? (p as any).documents : [],
      productImage: images.length > 0 ? images[0] : undefined,
      descriptionImage: undefined,
      netWeight: toLocalized(weightStr),
      nutritionalInfo: toLocalized(''),
      ingredients: toLocalized(''),
      allergens: toLocalized(''),
      warningText: toLocalized(''),
      recipe: undefined,
      assemblySteps: [],
      manufacturer: {
        name: toLocalized((p.manufacturer?.name || manuf?.name || comp?.name || '') as string),
        address: toLocalized(addressText),
        website: toLocalized(website),
        logo,
        isCompanyData: true,
        socialMedia: undefined,
        contact
      },
      metadata: (p as any).metadata || undefined,
      createdAt: (p as any).created_at ? new Date((p as any).created_at) : undefined,
      updatedAt: (p as any).updated_at ? new Date((p as any).updated_at) : undefined
    };
  }
  
  // Carregar dados reais do Supabase
  const loadProductData = useCallback(async (productId: string) => {
    try {
      setLoading(true);
      setError(null);
      const { product: dbProduct, error } = await productService.getPublicProductById(productId);
      if (error) {
        const msg = typeof error === 'object' && (error as any)?.message ? (error as any).message : String(error);
        const networkLike = /fetch|network|timeout/i.test(msg);
        setError(networkLike ? {
          type: 'network',
          message: t('common:networkError'),
          details: t('common:networkErrorDetails'),
          suggestions: [t('common:checkConnection'), t('common:tryAgainLater'), t('common:tryWifi')]
        } : {
          type: 'server',
          message: t('common:serverError'),
          details: t('common:serverErrorDetails'),
          suggestions: [t('common:tryAgainMinutes'), t('common:contactSupport'), t('common:checkStatusPage')]
        });
        setLoading(false);
        return;
      }
      if (!dbProduct) {
        setError({
          type: 'not_found',
          message: t('common:productNotFound'),
          details: `${t('common:productNotFoundDetails')} ID: "${productId}".`,
          suggestions: [t('common:checkQRCode'), t('common:confirmProductActive'), t('common:contactManufacturer')]
        });
        setLoading(false);
        return;
      }
      const uiProduct = mapToUIProduct(dbProduct);
      setProduct(uiProduct);
      setLoading(false);
    } catch (err: unknown) {
      setLoading(false);
      setError({
        type: 'unknown',
        message: t('common:unknownError'),
        details: t('common:unknownErrorDetails'),
        suggestions: [t('common:tryAgainLater'), t('common:contactSupport'), t('common:checkStatusPage')]
      });
    }
  }, [t]);  
  useEffect(() => {
  if (id) {
  loadProductData(id);
  }
  }, [id, loadProductData]);

  useEffect(() => {
  // Verificar se é usuário da empresa baseado em:
  // 1. Parâmetro na URL
  // 2. Referrer interno
  // 3. localStorage (simulando sessão)
  const urlParams = new URLSearchParams(location.search);
  const isPreview = urlParams.get('preview') === 'true';
  const hasCompanySession = localStorage.getItem('companySession') === 'true';
  const isInternalReferrer = document.referrer.includes(window.location.origin);
  
  setIsCompanyUser(isPreview || hasCompanySession || isInternalReferrer);
  }, [location]);

  // Detect browser language
  useEffect(() => {
  const browserLang = navigator.language.substring(0, 2);
  if (['pt', 'en', 'es'].includes(browserLang)) {
  i18n.changeLanguage(browserLang);
  }
  }, [i18n]);

  const handleGoBack = () => {
  // Se veio de uma página interna, volta para ela
  if (document.referrer.includes(window.location.origin)) {
  navigate(-1);
  } else {
  // Senão, vai para o dashboard
  navigate('/dashboard');
  }
  };
  
  if (loading) {
  return <LoadingComponent />;
  }

  if (error) {
  return <ErrorDisplay error={error} onRetry={() => id && loadProductData(id)} />;
  }

  if (!product) {
  return (
  <ErrorDisplay 
    error={{
      type: 'not_found',
      message: 'productNotFound',
      details: `productNotLoaded`,
      suggestions: [
        'checkQRCode',
        'reloadPage',
      ]
    }} 
    onRetry={() => id && loadProductData(id)} 
  />
  );
  }

  const currentLanguage = i18n.language as keyof LocalizedText;
  
  const handleShare = async () => {
  if (navigator.share) {
  navigator.share({
    title: getLocalizedText(product.name),
    url: window.location.href,
  });
  } else {
  navigator.clipboard.writeText(window.location.href);
  toast({
    title: t('common:linkCopied'),
    description: t('common:linkCopiedToClipboard'),
  });
  }
  };
  
  const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
  };
  
  const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5
    }
  }
  };
  
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      {/* Mobile Device Container */}
      <div className="w-80 h-[640px] bg-black rounded-[2.5rem] p-2 shadow-2xl">
        {/* Device Screen */}
        <div className="w-full h-full bg-white rounded-[2rem] overflow-hidden relative flex flex-col">
          {/* Notch */}
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-black rounded-b-2xl z-10"></div>
          
          {/* Scrollable Content */}
          <div className="h-full overflow-y-auto pt-6 scrollbar-hide">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b px-4 py-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {isCompanyUser && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleGoBack}
                      className="p-1 h-8 w-8"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-1 text-xs px-2">
                      <Globe className="h-3 w-3" />
                      {currentLanguage.toUpperCase()}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-card">
                    <DropdownMenuItem onClick={() => i18n.changeLanguage('pt')}>
                      🇧🇷 Português
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => i18n.changeLanguage('en')}>
                      🇺🇸 English
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => i18n.changeLanguage('es')}>
                      🇪🇸 Español
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </header>
            
            {/* Hero Section with Product Image */}
            <section className="px-4 py-4">
              {/* Product Image */}
              {product.productImage && (
                <div className="mb-4">
                  <img
                    src={product.productImage}
                    alt={getLocalizedText(product.name)}
                    onLoad={() => setImageLoading(false)}
                    className={`w-full aspect-square object-cover rounded-lg transition-opacity duration-500 ${
                      imageLoading ? 'opacity-0' : 'opacity-100'
                    }`}
                  />
                  {imageLoading && (
                    <div className="w-full aspect-square bg-gray-200 animate-pulse rounded-lg"></div>
                  )}
                </div>
              )}
              
              {/* Product Info */}
              <div className="space-y-2">
                <h1 className="text-xl font-bold text-foreground">
                  {getLocalizedText(product.name) || 'Nome do Produto'}
                </h1>
                <div className="flex items-center space-x-2 text-muted-foreground">
                  <span className="text-sm">{product.netWeight[currentLanguage] || product.netWeight.pt}</span>
                </div>
              </div>
            </section>
            
            {/* Content */}
            <main className="px-4 pb-4 space-y-4">
              <div className="space-y-4">
                {/* Product Description */}
                {(product.description || product.descriptionImage) && (
                  <Card className="overflow-hidden">
                    <div className="p-3 space-y-3">
                      {product.description && (
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          {getLocalizedText(product.description)}
                        </p>
                      )}
                      
                      {product.descriptionImage && (
                        <div className="rounded-lg overflow-hidden">
                          <img
                            src={product.descriptionImage}
                            alt="Imagem informativa do produto"
                            className="w-full h-auto object-cover"
                          />
                        </div>
                      )}
                    </div>
                  </Card>
                )}

                {/* Assembly Steps */}
                {product.assemblySteps.length > 0 && (
                  <Card className="overflow-hidden">
                    <div className="bg-muted p-3 border-b">
                      <h2 className="text-lg font-semibold text-foreground">{t('productForm:assemblySteps')}</h2>
                    </div>
                    
                    <div className="p-3">
                      <div className="space-y-3">
                        {product.assemblySteps.map((step, index) => (
                          <div key={`step-${index}`} className="p-3 rounded-lg bg-gray-50 space-y-2">
                            <p className="text-foreground text-sm font-medium">
                              {index + 1} - {step.text[currentLanguage] || step.text.pt}
                            </p>
                            {step.image && (
                              <div className="rounded-lg overflow-hidden">
                                <img
                                  src={step.image}
                                  alt={`Step ${index + 1}`}
                                  className="w-full h-32 object-cover"
                                />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>
                )}

                {/* Recipe */}
                {product.recipe && (
                  <Card className="overflow-hidden">
                    <div className="bg-muted p-3 border-b">
                      <h2 className="text-lg font-semibold text-foreground flex items-center">
                        <ChefHat className="h-4 w-4 mr-2" />
                        {t('productForm:relatedRecipe')}
                      </h2>
                    </div>
                    
                    <div className="p-3">
                      <div className="space-y-3">
                        <h3 className="text-lg font-bold text-foreground">
                          {product.recipe.title[currentLanguage] || product.recipe.title.pt}
                        </h3>
                        
                        {product.recipe.image && (
                          <div className="rounded-lg overflow-hidden">
                            <img
                              src={product.recipe.image}
                              alt={product.recipe.title[currentLanguage] || product.recipe.title.pt}
                              className="w-full h-32 object-cover"
                            />
                          </div>
                        )}
                        
                        <div>
                          <h4 className="font-semibold text-foreground mb-2 flex items-center text-sm">
                            <ClipboardList className="h-3 w-3 mr-1 text-primary" />
                            {t('productForm:recipeIngredients')}
                          </h4>
                          <p className="text-muted-foreground bg-muted p-2 rounded-lg text-xs">
                            {product.recipe.ingredients[currentLanguage] || product.recipe.ingredients.pt}
                          </p>
                        </div>
                        
                        <div>
                          <h4 className="font-semibold text-foreground mb-2 text-sm">{t('productForm:recipeInstructions')}</h4>
                          <p className="text-muted-foreground text-xs leading-relaxed">
                            {product.recipe.instructions[currentLanguage] || product.recipe.instructions.pt}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Legal Info */}
                <Card className="overflow-hidden">
                  
                  <div className="p-3 space-y-3">
                    <div className="space-y-3">
                      <div>
                        <div className="flex items-start space-x-2">
                          <Info className="h-4 w-4 text-primary mt-0.5" />
                          <div className="flex-1">
                            <h3 className="font-semibold text-foreground mb-1 text-sm">{t('productForm:ingredients')}</h3>
                            <p className="text-muted-foreground text-xs leading-relaxed">
                              {product.ingredients[currentLanguage] || product.ingredients.pt}
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex items-start space-x-2">
                          <AlertTriangle className="h-4 w-4 text-destructive mt-0.5" />
                          <div className="flex-1">
                            <h3 className="font-semibold text-foreground mb-1 text-sm">{t('productForm:allergens')}</h3>
                            <p className="text-muted-foreground text-xs leading-relaxed">
                              {product.allergens[currentLanguage] || product.allergens.pt}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div>
                      <div className="bg-orange-50 border border-orange-200 rounded-lg p-2">
                        <p className="text-xs text-orange-900">
                          {product.warningText[currentLanguage] || product.warningText.pt}
                        </p>
                      </div>
                      {product.warningImage && (
                        <img
                          src={product.warningImage}
                          alt="Warning"
                          className="mt-2 rounded-lg w-full"
                        />
                      )}
                    </div>
                    
                    {product.nutritionalInfo && product.nutritionalInfo[currentLanguage] && (
                      <div>
                        <Separator />
                        <div>
                          <h3 className="font-semibold text-foreground mb-2 text-sm">{t('productForm:nutritionalInfo')}</h3>
                          <div className="bg-gray-50 p-2 rounded-lg">
                            <img
                              src={product.nutritionalInfo[currentLanguage] || product.nutritionalInfo.pt}
                              alt="Nutritional Information"
                              className="w-full rounded-md"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </Card>

                {/* Manufacturer Info */}
                <Card className="overflow-hidden">
                  <div className="p-3 space-y-3">
                    {/* Logo e Nome do Fabricante */}
                    <div className="flex items-center space-x-3">
                      {product.manufacturer.logo && (
                        <img 
                          src={product.manufacturer.logo} 
                          alt={t('companySetup:logo')}
                          className="w-12 h-12 object-contain rounded-lg border border-border"
                        />
                      )}
                      <div>
                        <div>
                          <p className="font-semibold text-foreground text-sm">
                            {getLocalizedText(product.manufacturer.name)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Informações de Contato */}
                    <div className="space-y-2">
                      {getLocalizedText(product.manufacturer.address) && (
                        <div className="flex items-start space-x-2">
                          <MapPin className="h-4 w-4 text-primary mt-0.5" />
                          <p className="text-muted-foreground text-xs">
                            {getLocalizedText(product.manufacturer.address)}
                          </p>
                        </div>
                      )}
                      
                      {(getLocalizedText(product.manufacturer.website) || product.manufacturer.contact?.email || product.manufacturer.contact?.phone) && (
                        <div className="flex items-start space-x-2">
                          <LinkIcon className="h-4 w-4 text-primary mt-0.5" />
                          <a 
                            href={normalizeUrl(getLocalizedText(product.manufacturer.website) || product.manufacturer.contact?.email || product.manufacturer.contact?.phone)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline text-xs"
                          >
                            {getLocalizedText(product.manufacturer.website) || product.manufacturer.contact?.email || product.manufacturer.contact?.phone}
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Redes Sociais */}
                    {product.manufacturer.socialMedia && (
                      <div className="space-y-2">
                        <h3 className="font-medium text-foreground text-sm">{t('companySetup:socialMedia')}</h3>
                        <div className="flex flex-col space-y-1">
                          {product.manufacturer.socialMedia.instagram && (
                            <a 
                              key="instagram"
                              href={product.manufacturer.socialMedia.instagram}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center space-x-2 text-primary hover:text-primary/80 transition-colors"
                            >
                              <Instagram className="h-4 w-4" />
                              <span className="text-xs">Instagram</span>
                            </a>
                          )}
                          {product.manufacturer.socialMedia.facebook && (
                            <a 
                              key="facebook"
                              href={product.manufacturer.socialMedia.facebook}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center space-x-2 text-primary hover:text-primary/80 transition-colors"
                            >
                              <Facebook className="h-4 w-4" />
                              <span className="text-xs">Facebook</span>
                            </a>
                          )}
                          {product.manufacturer.socialMedia.twitter && (
                            <a 
                              key="twitter"
                              href={product.manufacturer.socialMedia.twitter}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center space-x-2 text-primary hover:text-primary/80 transition-colors"
                            >
                              <Twitter className="h-4 w-4" />
                              <span className="text-xs">Twitter</span>
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              </div>
            </main>
            
            {/* Footer */}
            <footer className="border-t border-border bg-card/50 px-4 py-3">
              <div className="text-center text-xs text-muted-foreground">
                <p>© 2024 qrPack</p>
              </div>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}