import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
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
  Building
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

export default function PublicProduct() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const [imageLoading, setImageLoading] = useState(true);
  
  // Detect browser language
  useEffect(() => {
    const browserLang = navigator.language.substring(0, 2);
    if (['pt', 'en', 'es'].includes(browserLang)) {
      i18n.changeLanguage(browserLang);
    }
  }, [i18n]);
  
  // Mock product data
  const product = {
    name: {
      pt: 'Biscoito Integral Premium',
      en: 'Premium Whole Grain Cookies',
      es: 'Galletas Integrales Premium'
    },
    category: 'Alimentos',
    productImage: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=800&q=80',
    netWeight: {
      pt: '200g',
      en: '200g',
      es: '200g'
    },
    nutritionalInfo: {
      pt: 'https://images.unsplash.com/photo-1606923829579-0cb981a83e2e?w=600&q=80',
      en: 'https://images.unsplash.com/photo-1606923829579-0cb981a83e2e?w=600&q=80',
      es: 'https://images.unsplash.com/photo-1606923829579-0cb981a83e2e?w=600&q=80'
    },
    ingredients: {
      pt: 'Farinha de trigo integral, açúcar mascavo, óleo de coco, ovos, fermento, sal',
      en: 'Whole wheat flour, brown sugar, coconut oil, eggs, baking powder, salt',
      es: 'Harina integral, azúcar moreno, aceite de coco, huevos, levadura, sal'
    },
    allergens: {
      pt: 'Contém glúten, ovos. Pode conter traços de leite e amendoim',
      en: 'Contains gluten, eggs. May contain traces of milk and peanuts',
      es: 'Contiene gluten, huevos. Puede contener trazas de leche y cacahuetes'
    },
    warningText: {
      pt: 'Manter em local seco e arejado. Após aberto, consumir em até 7 dias.',
      en: 'Keep in a dry and ventilated place. After opening, consume within 7 days.',
      es: 'Mantener en lugar seco y ventilado. Después de abierto, consumir en 7 días.'
    },
    warningImage: 'https://images.unsplash.com/photo-1602665742701-389671bc40c0?w=400&q=80',
    recipe: {
      title: {
        pt: 'Torta de Biscoito',
        en: 'Cookie Cake',
        es: 'Tarta de Galleta'
      },
      ingredients: {
        pt: '10 biscoitos, 200ml de leite, 2 colheres de açúcar',
        en: '10 cookies, 200ml milk, 2 tablespoons sugar',
        es: '10 galletas, 200ml de leche, 2 cucharadas de azúcar'
      },
      instructions: {
        pt: 'Triture os biscoitos, misture com leite e açúcar. Leve à geladeira por 2 horas.',
        en: 'Crush the cookies, mix with milk and sugar. Refrigerate for 2 hours.',
        es: 'Triturar las galletas, mezclar con leche y azúcar. Refrigerar durante 2 horas.'
      },
      image: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=600&q=80'
    },
    assemblySteps: [
      {
        text: {
          pt: 'Abra a embalagem com cuidado pela lateral',
          en: 'Open the package carefully from the side',
          es: 'Abra el paquete con cuidado por el lateral'
        },
        image: 'https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=400&q=80'
      },
      {
        text: {
          pt: 'Retire os biscoitos delicadamente para não quebrar',
          en: 'Remove the cookies gently to avoid breaking',
          es: 'Retire las galletas suavemente para no romperlas'
        },
        image: 'https://images.unsplash.com/photo-1548365328-8c6db3220e4c?w=400&q=80'
      },
      {
        text: {
          pt: 'Sirva em um prato e aproveite com sua bebida favorita',
          en: 'Serve on a plate and enjoy with your favorite drink',
          es: 'Sirva en un plato y disfrute con su bebida favorita'
        },
        image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&q=80'
      }
    ],
    manufacturer: {
      name: {
        pt: 'Alimentos Saudáveis Ltda',
        en: 'Healthy Foods Ltd',
        es: 'Alimentos Saludables S.L.'
      },
      address: {
        pt: 'Rua das Indústrias, 123 - São Paulo, SP - CEP: 01234-567',
        en: '123 Industry Street - São Paulo, SP - ZIP: 01234-567',
        es: 'Calle de las Industrias, 123 - São Paulo, SP - CP: 01234-567'
      },
      website: {
        pt: 'www.alimentossaudaveis.com.br',
        en: 'www.healthyfoods.com',
        es: 'www.alimentossaludables.es'
      }
    }
  };
  
  const currentLang = i18n.language as 'pt' | 'en' | 'es';
  
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.name[currentLang],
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
    <div className="min-h-screen bg-gradient-subtle">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/90 backdrop-blur-lg border-b border-border shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center space-x-3"
            >
              <div className="bg-gradient-primary p-2 rounded-xl shadow-glow">
                <Package className="h-6 w-6 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl bg-gradient-primary bg-clip-text text-transparent">
                PackSaaS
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
                    {currentLang.toUpperCase()}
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
                className="bg-gradient-primary hover:opacity-90 text-primary-foreground gap-2"
              >
                <Share2 className="h-4 w-4" />
                {t('share')}
              </Button>
            </motion.div>
          </div>
        </div>
      </header>
      
      {/* Hero Section with Product Image */}
      <section className="relative overflow-hidden bg-gradient-primary py-12">
        <div className="absolute inset-0 bg-black/10"></div>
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
                    alt={product.name[currentLang]}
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
            <div className="text-white space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Badge className="bg-white/20 text-white border-white/30 mb-3">
                  {product.category}
                </Badge>
                <h1 className="text-4xl md:text-5xl font-bold mb-3">
                  {product.name[currentLang]}
                </h1>
                <div className="flex items-center space-x-2 text-white/90">
                  <Weight className="h-5 w-5" />
                  <span className="text-lg">{product.netWeight[currentLang]}</span>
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
          {/* Legal Information */}
          <motion.div variants={itemVariants}>
            <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
              <div className="bg-gradient-primary p-4">
                <h2 className="text-xl font-semibold text-white flex items-center">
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
                          {product.ingredients[currentLang]}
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
                          {product.allergens[currentLang]}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="font-semibold text-foreground mb-3 flex items-center">
                    <AlertTriangle className="h-4 w-4 mr-2 text-orange-500" />
                    {t('warningText')}
                  </h3>
                  <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
                    <p className="text-sm text-orange-900 dark:text-orange-200">
                      {product.warningText[currentLang]}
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
                
                {product.nutritionalInfo && product.nutritionalInfo[currentLang] && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="font-semibold text-foreground mb-3">{t('nutritionalInfo')}</h3>
                      <div className="bg-gradient-card p-4 rounded-lg">
                        <img
                          src={product.nutritionalInfo[currentLang]}
                          alt="Nutritional Information"
                          className="rounded-lg w-full max-w-lg mx-auto shadow-md"
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
            </Card>
          </motion.div>
          
          {/* Recipe */}
          {product.recipe && (
            <motion.div variants={itemVariants}>
              <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
                <div className="bg-gradient-primary p-4">
                  <h2 className="text-xl font-semibold text-white flex items-center">
                    <ChefHat className="h-5 w-5 mr-2" />
                    {t('relatedRecipe')}
                  </h2>
                </div>
                
                <div className="p-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h3 className="text-2xl font-bold text-foreground">
                        {product.recipe.title[currentLang]}
                      </h3>
                      
                      <div>
                        <h4 className="font-semibold text-foreground mb-2 flex items-center">
                          <ClipboardList className="h-4 w-4 mr-2 text-primary" />
                          {t('recipeIngredients')}
                        </h4>
                        <p className="text-muted-foreground bg-muted p-3 rounded-lg">
                          {product.recipe.ingredients[currentLang]}
                        </p>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-foreground mb-2">{t('recipeInstructions')}</h4>
                        <p className="text-muted-foreground leading-relaxed">
                          {product.recipe.instructions[currentLang]}
                        </p>
                      </div>
                    </div>
                    
                    {product.recipe.image && (
                      <div className="relative rounded-xl overflow-hidden shadow-md">
                        <img
                          src={product.recipe.image}
                          alt={product.recipe.title[currentLang]}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
          
          {/* Assembly Steps */}
          {product.assemblySteps.length > 0 && (
            <motion.div variants={itemVariants}>
              <Card className="overflow-hidden shadow-lg">
                <div className="bg-gradient-primary p-4">
                  <h2 className="text-xl font-semibold text-white">{t('assemblySteps')}</h2>
                </div>
                
                <div className="p-6">
                  <div className="space-y-4">
                    {product.assemblySteps.map((step, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * index }}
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
                                {step.text[currentLang]}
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
          
          {/* Manufacturer */}
          <motion.div variants={itemVariants}>
            <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
              <div className="bg-gradient-primary p-4">
                <h2 className="text-xl font-semibold text-white flex items-center">
                  <Factory className="h-5 w-5 mr-2" />
                  {t('manufacturerInfo')}
                </h2>
              </div>
              
              <div className="p-6 space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <Building className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-semibold text-foreground">
                        {product.manufacturer.name[currentLang]}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <MapPin className="h-5 w-5 text-primary mt-0.5" />
                    <p className="text-muted-foreground text-sm">
                      {product.manufacturer.address[currentLang]}
                    </p>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <LinkIcon className="h-5 w-5 text-primary mt-0.5" />
                    <a 
                      href={`https://${product.manufacturer.website[currentLang]}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline text-sm"
                    >
                      {product.manufacturer.website[currentLang]}
                    </a>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      </main>
      
      {/* Footer */}
      <footer className="mt-12 border-t border-border bg-card/50">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center text-sm text-muted-foreground">
            <p>© 2024 PackSaaS - Sistema de Gestão de Embalagens</p>
          </div>
        </div>
      </footer>
    </div>
  );
}