import { Product } from '../types/product';

export const products: Product[] = [
  {
    id: '1',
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
    description: {
      pt: 'Biscoitos integrais feitos com ingredientes selecionados, ricos em fibras e com sabor irresistível. Perfeitos para um lanche saudável.',
      en: 'Whole grain cookies made with selected ingredients, rich in fiber and with irresistible flavor. Perfect for a healthy snack.',
      es: 'Galletas integrales hechas con ingredientes seleccionados, ricas en fibra y con sabor irresistible. Perfectas para un snack saludable.'
    },
    descriptionImage: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=800&q=80',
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
        id: '1',
        text: {
          pt: 'Abra a embalagem com cuidado pela lateral',
          en: 'Open the package carefully from the side',
          es: 'Abra el paquete con cuidado por el lateral'
        },
        image: 'https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=400&q=80'
      },
      {
        id: '2',
        text: {
          pt: 'Retire os biscoitos delicadamente para não quebrar',
          en: 'Remove the cookies gently to avoid breaking',
          es: 'Retire las galletas suavemente para no romperlas'
        },
        image: 'https://images.unsplash.com/photo-1548365328-8c6db3220e4c?w=400&q=80'
      },
      {
        id: '3',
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
      logo: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=200&q=80',
      address: {
        pt: 'Rua das Indústrias, 123 - São Paulo, SP - CEP: 01234-567',
        en: '123 Industry Street - São Paulo, SP - ZIP: 01234-567',
        es: 'Calle de las Industrias, 123 - São Paulo, SP - CP: 01234-567'
      },
      website: {
        pt: 'www.alimentossaudaveis.com.br',
        en: 'www.healthyfoods.com',
        es: 'www.alimentossaludables.es'
      },
      socialMedia: {
        instagram: 'https://instagram.com/alimentossaudaveis',
        facebook: 'https://facebook.com/alimentossaudaveis',
        twitter: 'https://twitter.com/alimentossaudaveis'
      }
    }
  },
  {
    id: '2',
    name: {
      pt: 'Café Gourmet Arábica',
      en: 'Gourmet Arabica Coffee',
      es: 'Café Gourmet Arábica'
    },
    category: 'Bebidas',
    productImage: 'https://images.unsplash.com/photo-1511920183359-32b13c3e34a5?w=800&q=80',
    netWeight: {
      pt: '500g',
      en: '500g',
      es: '500g'
    },
    ingredients: {
      pt: 'Grãos de café 100% Arábica',
      en: '100% Arabica coffee beans',
      es: 'Granos de café 100% Arábica'
    },
    allergens: {
      pt: 'Não contém alérgenos comuns.',
      en: 'Does not contain common allergens.',
      es: 'No contiene alérgenos comunes.'
    },
    warningText: {
      pt: 'Conservar em local fresco e seco.',
      en: 'Store in a cool, dry place.',
      es: 'Conservar en lugar fresco y seco.'
    },
    description: {
      pt: 'Café gourmet de grãos 100% arábica, torrado artesanalmente para preservar o aroma e sabor únicos. Ideal para apreciadores de café especial.',
      en: 'Gourmet coffee with 100% arabica beans, artisanally roasted to preserve unique aroma and flavor. Ideal for specialty coffee lovers.',
      es: 'Café gourmet de granos 100% arábica, tostado artesanalmente para preservar el aroma y sabor únicos. Ideal para amantes del café especial.'
    },
    descriptionImage: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80',
    assemblySteps: [],
    manufacturer: {
      name: {
        pt: 'Café do Fazendeiro',
        en: 'Farmer\'s Coffee',
        es: 'Café del Granjero'
      },
      logo: 'https://images.unsplash.com/photo-1559924994-b6c6a3724a45?w=200&q=80',
      address: {
        pt: 'Fazenda Boa Vista, s/n - Minas Gerais, MG',
        en: 'Boa Vista Farm, s/n - Minas Gerais, MG',
        es: 'Hacienda Boa Vista, s/n - Minas Gerais, MG'
      },
      website: {
        pt: 'www.cafedofazendeiro.com.br',
        en: 'www.farmerscoffee.com',
        es: 'www.cafedelgranjero.es'
      },
      socialMedia: {
        instagram: 'https://instagram.com/cafedofazendeiro'
      }
    }
  }
];