import { useEffect, useState } from 'react';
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
  Info,
  ClipboardList,
  MapPin,
  Link as LinkIcon,
  ChevronRight,
  Building,
  Instagram,
  Facebook,
  Twitter,
  ArrowLeft,
  RefreshCw,
  Wifi,
  Server,
  Database,
  XCircle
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
import { LocalizedText, Product } from '@/types/product';
import { products } from '@/data/products';
import { LoadingComponent } from '@/components/common/LoadingComponent';
import { ErrorComponent } from '@/components/common/ErrorComponent';

export default function PublicProduct() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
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
  
  // Função para simular carregamento de dados com possibilidade de erro
  const loadProductData = async (productId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      // Simular delay de rede
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const foundProduct = products.find(p => p.id === productId);

      if (foundProduct) {
        setProduct(foundProduct);
      } else {
        throw new Error('PRODUCT_NOT_FOUND');
      }
      
      // Se chegou até aqui, carregamento foi bem-sucedido
      setLoading(false);
    } catch (err: any) {
      setLoading(false);
      
      const errorType = err.message;
      switch (errorType) {
        case 'PRODUCT_NOT_FOUND':
          setError({
            type: 'not_found',
            message: 'Produto não encontrado',
            details: `O produto com ID "${productId}" não existe em nossa base de dados.`,
            suggestions: [
              'Verifique se o código QR está correto',
              'Confirme se o produto ainda está ativo',
              'Entre em contato com o fabricante se o problema persistir'
            ]
          });
          break;
        case 'NETWORK_ERROR':
          setError({
            type: 'network',
            message: 'Erro de conectividade',
            details: 'Não foi possível conectar aos nossos servidores. Verifique sua conexão com a internet.',
            suggestions: [
              'Verifique sua conexão com a internet',
              'Tente novamente em alguns instantes',
              'Se estiver usando dados móveis, tente conectar ao Wi-Fi'
            ]
          });
          break;
        case 'SERVER_ERROR':
          setError({
            type: 'server',
            message: 'Erro interno do servidor',
            details: 'Nossos servidores estão temporariamente indisponíveis.',
            suggestions: [
              'Tente novamente em alguns minutos',
              'Se o problema persistir, entre em contato conosco',
              'Verifique nossa página de status para atualizações'
            ]
          });
          break;
        case 'DATA_CORRUPTION':
          setError({
            type: 'data_corruption',
            message: 'Dados do produto corrompidos',
            details: 'As informações deste produto estão incompletas ou corrompidas.',
            suggestions: [
              'Entre em contato com o fabricante',
              'Reporte este problema para que possamos corrigi-lo',
              'Tente escanear o código QR novamente'
            ]
          });
          break;
        default:
          setError({
            type: 'unknown',
            message: 'Erro inesperado',
            details: 'Ocorreu um erro inesperado ao carregar as informações do produto.',
            suggestions: [
              'Tente recarregar a página',
              'Verifique sua conexão com a internet',
              'Se o problema persistir, entre em contato conosco'
            ]
          });
      }
    }
  };

  useEffect(() => {
    if (id) {
      loadProductData(id);
    }
  }, [id]);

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
    return <ErrorComponent error={error} onRetry={() => id && loadProductData(id)} />;
  }

  if (!product) {
    return (
      <ErrorComponent 
        error={{
          type: 'not_found',
          message: 'Produto não encontrado',
          details: `O produto não pôde ser carregado.`,
          suggestions: [
            'Verifique se o código QR está correto',
            'Tente recarregar a página',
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
        title: product.name[currentLanguage],
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link copiado!",
        description: "O link foi copiado para sua área de transferência",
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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-md border-b border-border shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center space-x-3"
            >
              {/* Botão de voltar - apenas para usuários da empresa */}
              {isCompanyUser && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleGoBack}
                  className="mr-2"
                >
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Voltar
                </Button>
              )}
              
              <div className="bg-primary p-2 rounded-xl">
                <Package className="h-6 w-6 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl text-foreground">
                qrPack
              </span>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center space-x-2"
            >
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Globe className="h-4 w-4" />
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
              
              <Button 
                onClick={handleShare} 
                size="sm" 
                variant="default"
                className="gap-2"
              >
                <Share2 className="h-4 w-4" />
                {t('share')}
              </Button>
            </motion.div>
          </div>
        </div>
      </header>
      
      {/* Hero Section with Product Image */}
      <section className="relative overflow-hidden bg-muted py-12">
        <div className="absolute inset-0 bg-gradient-subtle"></div>
        <div className="container mx-auto px-4 relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="grid md:grid-cols-2 gap-8 items-center"
          >
            {/* Product Image */}
            {product.productImage && (
              <div className="relative">
                <motion.div
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="relative rounded-2xl overflow-hidden shadow-2xl"
                >
                  <img
                    src={product.productImage}
                    alt={product.name[currentLanguage] || product.name.pt}
                    onLoad={() => setImageLoading(false)}
                    className={`w-full h-[400px] object-cover transition-opacity duration-500 ${
                      imageLoading ? 'opacity-0' : 'opacity-100'
                    }`}
                  />
                  {imageLoading && (
                    <div className="absolute inset-0 bg-gradient-card animate-pulse"></div>
                  )}
                </motion.div>
              </div>
            )}
            
            {/* Product Info */}
            <div className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Badge className="bg-primary/10 text-primary border-primary/20 mb-3">
                  {product.category}
                </Badge>
                <h1 className="text-4xl md:text-5xl font-bold mb-3 text-foreground">
                  {product.name[currentLanguage] || product.name.pt || 'Nome do Produto'}
                </h1>
                <div className="flex items-center space-x-2 text-muted-foreground">
                  <span className="text-lg">{product.netWeight[currentLanguage] || product.netWeight.pt}</span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
      
      {/* Content */}
      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          {/* 2. Segundo Bloco: Modo de Preparo (Assembly Steps) */}
          {product.assemblySteps.length > 0 && (
            <motion.div variants={itemVariants} key="assembly-steps">
              <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
                <div className="bg-muted p-4 border-b">
                  <h2 className="text-xl font-semibold text-foreground">{t('assemblySteps')}</h2>
                </div>
                
                <div className="p-6">
                  <div className="space-y-4">
                    {product.assemblySteps.map((step, index) => (
                      <motion.div
                        key={`step-${index}`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="group"
                      >
                        <div className="flex gap-4 p-4 rounded-xl bg-gradient-card hover:shadow-md transition-all">
                          <div className="flex-shrink-0">
                            <div className="w-10 h-10 rounded-full bg-gradient-primary text-primary-foreground flex items-center justify-center font-bold shadow-glow">
                              {index + 1}
                            </div>
                          </div>
                          <div className="flex-1 space-y-3">
                            <div className="flex items-start justify-between">
                              <p className="text-foreground font-medium">
                                {step.text[currentLanguage] || step.text.pt}
                              </p>
                              <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                            </div>
                            {step.image && (
                              <div className="rounded-lg overflow-hidden shadow-sm">
                                <img
                                  src={step.image}
                                  alt={`Step ${index + 1}`}
                                  className="w-full h-48 object-cover"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {/* 3. Terceiro Bloco: Receita */}
          {product.recipe && (
            <motion.div variants={itemVariants} key="recipe">
              <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
                <div className="bg-muted p-4 border-b">
                  <h2 className="text-xl font-semibold text-foreground flex items-center">
                    <ChefHat className="h-5 w-5 mr-2" />
                    {t('relatedRecipe')}
                  </h2>
                </div>
                
                <div className="p-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h3 className="text-2xl font-bold text-foreground">
                        {product.recipe.title[currentLanguage] || product.recipe.title.pt}
                      </h3>
                      
                      <div>
                        <h4 className="font-semibold text-foreground mb-2 flex items-center">
                          <ClipboardList className="h-4 w-4 mr-2 text-primary" />
                          {t('recipeIngredients')}
                        </h4>
                        <p className="text-muted-foreground bg-muted p-3 rounded-lg">
                          {product.recipe.ingredients[currentLanguage] || product.recipe.ingredients.pt}
                        </p>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-foreground mb-2">{t('recipeInstructions')}</h4>
                        <p className="text-muted-foreground leading-relaxed">
                          {product.recipe.instructions[currentLanguage] || product.recipe.instructions.pt}
                        </p>
                      </div>
                    </div>
                    
                    {product.recipe.image && (
                      <div className="relative rounded-xl overflow-hidden shadow-md">
                        <img
                          src={product.recipe.image}
                          alt={product.recipe.title[currentLanguage] || product.recipe.title.pt}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {/* 4. Quarto Bloco: Informações Legais */}
          <motion.div variants={itemVariants} key="legal-info">
            <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
              <div className="bg-muted p-4 border-b">
                <h2 className="text-xl font-semibold text-foreground flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2" />
                  {t('legalInfo')}
                </h2>
              </div>
              
              <div className="p-6 space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-start space-x-2 mb-2">
                      <Info className="h-5 w-5 text-primary mt-0.5" />
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground mb-1">{t('ingredients')}</h3>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          {product.ingredients[currentLanguage] || product.ingredients.pt}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex items-start space-x-2 mb-2">
                      <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground mb-1">{t('allergens')}</h3>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          {product.allergens[currentLanguage] || product.allergens.pt}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
                    <p className="text-sm text-orange-900 dark:text-orange-200">
                      {product.warningText[currentLanguage] || product.warningText.pt}
                    </p>
                  </div>
                  {product.warningImage && (
                    <img
                      src={product.warningImage}
                      alt="Warning"
                      className="mt-4 rounded-lg w-full max-w-md mx-auto"
                    />
                  )}
                </div>
                
                {product.nutritionalInfo && product.nutritionalInfo[currentLanguage] && (
                  <div>
                    <Separator />
                    <div>
                      <h3 className="font-semibold text-foreground mb-3">{t('nutritionalInfo')}</h3>
                      <div className="bg-gradient-card p-4 rounded-lg">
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
          </motion.div>

          {/* 5. Quinto Bloco: Informações do Fabricante */}
          <motion.div variants={itemVariants} key="manufacturer-info">
            <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
              <div className="bg-muted p-4 border-b">
                <h2 className="text-xl font-semibold text-foreground flex items-center">
                  <Factory className="h-5 w-5 mr-2" />
                  {t('manufacturerInfo')}
                </h2>
              </div>
              
              <div className="p-6 space-y-6">
                {/* Logo e Nome do Fabricante */}
                <div className="flex items-center space-x-4">
                  {product.manufacturer.logo && (
                    <img 
                      src={product.manufacturer.logo} 
                      alt="Logo do Fabricante"
                      className="w-16 h-16 object-contain rounded-lg border border-border"
                    />
                  )}
                  <div>
                    <div className="flex items-start space-x-3">
                      <Building className="h-5 w-5 text-primary mt-0.5" />
                      <div>
                        <p className="font-semibold text-foreground text-lg">
                          {product.manufacturer.name[currentLanguage] || product.manufacturer.name.pt}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Informações de Contato */}
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <MapPin className="h-5 w-5 text-primary mt-0.5" />
                    <p className="text-muted-foreground text-sm">
                      {product.manufacturer.address[currentLanguage] || product.manufacturer.address.pt}
                    </p>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <LinkIcon className="h-5 w-5 text-primary mt-0.5" />
                    <a 
                      href={`https://${product.manufacturer.website[currentLanguage] || product.manufacturer.website.pt}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline text-sm"
                    >
                      {product.manufacturer.website[currentLanguage] || product.manufacturer.website.pt}
                    </a>
                  </div>
                </div>

                {/* Redes Sociais */}
                {product.manufacturer.socialMedia && (
                  <div className="space-y-3">
                    <h3 className="font-medium text-foreground">Redes Sociais</h3>
                    <div className="flex space-x-4">
                      {product.manufacturer.socialMedia.instagram && (
                        <a 
                          key="instagram"
                          href={product.manufacturer.socialMedia.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center space-x-2 text-primary hover:text-primary/80 transition-colors"
                        >
                          <Instagram className="h-5 w-5" />
                          <span className="text-sm">Instagram</span>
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
                          <Facebook className="h-5 w-5" />
                          <span className="text-sm">Facebook</span>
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
                          <Twitter className="h-5 w-5" />
                          <span className="text-sm">Twitter</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </motion.div>
        </motion.div>
      </main>
      
      {/* Footer */}
      <footer className="mt-12 border-t border-border bg-card/50">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center text-sm text-muted-foreground">
            <p>© 2024 qrPack - Sistema de Gestão de Embalagens</p>
          </div>
        </div>
      </footer>
    </div>
  );
}