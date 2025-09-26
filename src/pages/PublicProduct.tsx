import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Package, AlertTriangle, ChefHat, Factory, Share2, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function PublicProduct() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  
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
    netWeight: {
      pt: '200g',
      en: '200g',
      es: '200g'
    },
    nutritionalInfo: {
      pt: '/api/placeholder/400/300',
      en: '/api/placeholder/400/300',
      es: '/api/placeholder/400/300'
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
      pt: 'Manter em local seco e arejado',
      en: 'Keep in a dry and ventilated place',
      es: 'Mantener en lugar seco y ventilado'
    },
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
      }
    },
    assemblySteps: [
      {
        text: {
          pt: 'Abra a embalagem com cuidado',
          en: 'Open the package carefully',
          es: 'Abra el paquete con cuidado'
        },
        image: '/api/placeholder/300/200'
      },
      {
        text: {
          pt: 'Retire os biscoitos delicadamente',
          en: 'Remove the cookies gently',
          es: 'Retire las galletas suavemente'
        },
        image: '/api/placeholder/300/200'
      },
      {
        text: {
          pt: 'Sirva em um prato e aproveite',
          en: 'Serve on a plate and enjoy',
          es: 'Sirva en un plato y disfrute'
        },
        image: '/api/placeholder/300/200'
      }
    ],
    manufacturer: {
      name: {
        pt: 'Alimentos Saudáveis Ltda',
        en: 'Healthy Foods Ltd',
        es: 'Alimentos Saludables S.L.'
      },
      address: {
        pt: 'Rua das Indústrias, 123 - São Paulo, SP',
        en: '123 Industry Street - São Paulo, SP',
        es: 'Calle de las Industrias, 123 - São Paulo, SP'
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
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Package className="h-6 w-6 text-primary" />
              <span className="font-bold text-lg">PackSaaS</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Globe className="h-4 w-4 mr-2" />
                    {currentLang.toUpperCase()}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-card">
                  <DropdownMenuItem onClick={() => i18n.changeLanguage('pt')}>
                    Português
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => i18n.changeLanguage('en')}>
                    English
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => i18n.changeLanguage('es')}>
                    Español
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              
              <Button onClick={handleShare} size="sm" variant="outline">
                <Share2 className="h-4 w-4 mr-2" />
                {t('share')}
              </Button>
            </div>
          </div>
        </div>
      </header>
      
      {/* Content */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Product Header */}
          <Card className="p-6 bg-gradient-card">
            <div className="flex items-start space-x-4">
              <div className="p-3 rounded-lg bg-gradient-primary">
                <Package className="h-8 w-8 text-primary-foreground" />
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold mb-2">{product.name[currentLang]}</h1>
                <p className="text-muted-foreground">{product.category}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {t('netWeight')}: {product.netWeight[currentLang]}
                </p>
              </div>
            </div>
          </Card>
          
          {/* Legal Information */}
          <Card className="p-6 bg-gradient-card">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2 text-primary" />
              {t('legalInfo')}
            </h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">{t('ingredients')}</h3>
                <p className="text-muted-foreground">{product.ingredients[currentLang]}</p>
              </div>
              
              <Separator />
              
              <div>
                <h3 className="font-medium mb-2">{t('allergens')}</h3>
                <p className="text-muted-foreground">{product.allergens[currentLang]}</p>
              </div>
              
              <Separator />
              
              <div>
                <h3 className="font-medium mb-2">{t('warningText')}</h3>
                <p className="text-muted-foreground">{product.warningText[currentLang]}</p>
              </div>
              
              {product.nutritionalInfo && product.nutritionalInfo[currentLang] && (
                <>
                  <Separator />
                  <div>
                    <h3 className="font-medium mb-2">{t('nutritionalInfo')}</h3>
                    <img
                      src={product.nutritionalInfo[currentLang]}
                      alt="Nutritional Information"
                      className="rounded-lg max-w-full h-auto"
                    />
                  </div>
                </>
              )}
            </div>
          </Card>
          
          {/* Recipe */}
          {product.recipe && (
            <Card className="p-6 bg-gradient-card">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <ChefHat className="h-5 w-5 mr-2 text-primary" />
                {t('relatedRecipe')}
              </h2>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium mb-2">{product.recipe.title[currentLang]}</h3>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">{t('recipeIngredients')}</h4>
                  <p className="text-muted-foreground">{product.recipe.ingredients[currentLang]}</p>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">{t('recipeInstructions')}</h4>
                  <p className="text-muted-foreground">{product.recipe.instructions[currentLang]}</p>
                </div>
              </div>
            </Card>
          )}
          
          {/* Assembly Steps */}
          {product.assemblySteps.length > 0 && (
            <Card className="p-6 bg-gradient-card">
              <h2 className="text-xl font-semibold mb-4">{t('assemblySteps')}</h2>
              
              <div className="space-y-4">
                {product.assemblySteps.map((step, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start space-x-4 p-4 rounded-lg bg-card"
                  >
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-primary text-primary-foreground flex items-center justify-center font-semibold">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="mb-3">{step.text[currentLang]}</p>
                      {step.image && (
                        <img
                          src={step.image}
                          alt={`Step ${index + 1}`}
                          className="rounded-lg max-w-full h-auto"
                        />
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </Card>
          )}
          
          {/* Manufacturer */}
          <Card className="p-6 bg-gradient-card">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <Factory className="h-5 w-5 mr-2 text-primary" />
              {t('manufacturerInfo')}
            </h2>
            
            <div className="space-y-2">
              <p className="font-medium">{product.manufacturer.name[currentLang]}</p>
              <p className="text-muted-foreground">{product.manufacturer.address[currentLang]}</p>
              <p className="text-primary">{product.manufacturer.website[currentLang]}</p>
            </div>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}