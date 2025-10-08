import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useTranslation } from 'react-i18next';
import { 
  AlertTriangle, 
  TrendingUp, 
  QrCode, 
  Package,
  Calendar,
  BarChart3,
  Shield,
  Eye
} from 'lucide-react';
import { Product } from '@/types/product';

// Interfaces específicas para insights
interface ProductWithScans extends Product {
  scans: number;
  scanGrowth: number;
}

interface AllergenStats {
  allergen: string;
  count: number;
  percentage: number;
  severity: 'low' | 'medium' | 'high';
}

interface ProductInsightsData {
  // Produtos próximos ao vencimento
  expiringProducts: Product[];
  
  // Produtos mais escaneados
  topScannedProducts: ProductWithScans[];
  
  // Produtos sem QR code
  productsWithoutQR: Product[];
  
  // Análise de ingredientes (alérgenos mais comuns)
  allergenAnalysis: AllergenStats[];
}

interface ProductInsightsProps {
  data?: ProductInsightsData;
}

// Dados mock para demonstração
const mockData: ProductInsightsData = {
  expiringProducts: [
    {
      id: '1',
      name: { pt: 'Biscoito Integral Premium', en: 'Premium Whole Grain Cookies', es: 'Galletas Integrales Premium' },
      category: 'Alimentos',
      netWeight: { pt: '200g', en: '200g', es: '200g' },
      ingredients: { pt: 'Farinha integral, açúcar', en: 'Whole flour, sugar', es: 'Harina integral, azúcar' },
      allergens: { pt: 'Glúten', en: 'Gluten', es: 'Gluten' },
      warningText: { pt: 'Consumir até 15/02/2024', en: 'Consume until 15/02/2024', es: 'Consumir hasta 15/02/2024' },
      assemblySteps: [],
      manufacturer: {
        name: { pt: 'Empresa ABC', en: 'ABC Company', es: 'Empresa ABC' },
        address: { pt: 'São Paulo, SP', en: 'São Paulo, SP', es: 'São Paulo, SP' },
        website: { pt: 'www.abc.com', en: 'www.abc.com', es: 'www.abc.com' }
      }
    },
    {
      id: '2',
      name: { pt: 'Suco Natural Detox', en: 'Natural Detox Juice', es: 'Jugo Natural Detox' },
      category: 'Bebidas',
      netWeight: { pt: '500ml', en: '500ml', es: '500ml' },
      ingredients: { pt: 'Frutas naturais', en: 'Natural fruits', es: 'Frutas naturales' },
      allergens: { pt: 'Nenhum', en: 'None', es: 'Ninguno' },
      warningText: { pt: 'Consumir até 20/02/2024', en: 'Consume until 20/02/2024', es: 'Consumir hasta 20/02/2024' },
      assemblySteps: [],
      manufacturer: {
        name: { pt: 'Empresa XYZ', en: 'XYZ Company', es: 'Empresa XYZ' },
        address: { pt: 'Rio de Janeiro, RJ', en: 'Rio de Janeiro, RJ', es: 'Rio de Janeiro, RJ' },
        website: { pt: 'www.xyz.com', en: 'www.xyz.com', es: 'www.xyz.com' }
      }
    }
  ],
  topScannedProducts: [
    {
      id: '3',
      name: { pt: 'Whey Protein Gold', en: 'Gold Whey Protein', es: 'Proteína Whey Gold' },
      category: 'Suplementos',
      netWeight: { pt: '1kg', en: '1kg', es: '1kg' },
      ingredients: { pt: 'Proteína do soro do leite', en: 'Whey protein', es: 'Proteína de suero' },
      allergens: { pt: 'Leite', en: 'Milk', es: 'Leche' },
      warningText: { pt: 'Manter refrigerado', en: 'Keep refrigerated', es: 'Mantener refrigerado' },
      assemblySteps: [],
      manufacturer: {
        name: { pt: 'Suplementos Pro', en: 'Pro Supplements', es: 'Suplementos Pro' },
        address: { pt: 'Belo Horizonte, MG', en: 'Belo Horizonte, MG', es: 'Belo Horizonte, MG' },
        website: { pt: 'www.pro.com', en: 'www.pro.com', es: 'www.pro.com' }
      },
      scans: 1234,
      scanGrowth: 25
    },
    {
      id: '4',
      name: { pt: 'Granola Artesanal', en: 'Artisanal Granola', es: 'Granola Artesanal' },
      category: 'Alimentos',
      netWeight: { pt: '300g', en: '300g', es: '300g' },
      ingredients: { pt: 'Aveia, mel, castanhas', en: 'Oats, honey, nuts', es: 'Avena, miel, nueces' },
      allergens: { pt: 'Castanhas', en: 'Nuts', es: 'Nueces' },
      warningText: { pt: 'Pode conter traços de amendoim', en: 'May contain peanut traces', es: 'Puede contener trazas de maní' },
      assemblySteps: [],
      manufacturer: {
        name: { pt: 'Artesanal Foods', en: 'Artisanal Foods', es: 'Artesanal Foods' },
        address: { pt: 'Curitiba, PR', en: 'Curitiba, PR', es: 'Curitiba, PR' },
        website: { pt: 'www.artesanal.com', en: 'www.artesanal.com', es: 'www.artesanal.com' }
      },
      scans: 987,
      scanGrowth: 18
    }
  ],
  productsWithoutQR: [
    {
      id: '5',
      name: { pt: 'Barra de Cereal Light', en: 'Light Cereal Bar', es: 'Barra de Cereal Light' },
      category: 'Alimentos',
      netWeight: { pt: '25g', en: '25g', es: '25g' },
      ingredients: { pt: 'Cereais, mel', en: 'Cereals, honey', es: 'Cereales, miel' },
      allergens: { pt: 'Glúten', en: 'Gluten', es: 'Gluten' },
      warningText: { pt: 'Manter em local seco', en: 'Keep in dry place', es: 'Mantener en lugar seco' },
      assemblySteps: [],
      manufacturer: {
        name: { pt: 'Healthy Foods', en: 'Healthy Foods', es: 'Healthy Foods' },
        address: { pt: 'Porto Alegre, RS', en: 'Porto Alegre, RS', es: 'Porto Alegre, RS' },
        website: { pt: 'www.healthy.com', en: 'www.healthy.com', es: 'www.healthy.com' }
      }
    }
  ],
  allergenAnalysis: [
    { allergen: 'Glúten', count: 45, percentage: 32, severity: 'high' },
    { allergen: 'Leite', count: 38, percentage: 27, severity: 'high' },
    { allergen: 'Ovos', count: 25, percentage: 18, severity: 'medium' },
    { allergen: 'Soja', count: 18, percentage: 13, severity: 'medium' },
    { allergen: 'Castanhas', count: 14, percentage: 10, severity: 'low' }
  ]
};

export function ProductInsights({ data = mockData }: ProductInsightsProps) {
  const { t } = useTranslation(['dashboard', 'common']);

  const getSeverityColor = (severity: string) => {
    const colors = {
      high: 'text-red-600 bg-red-50',
      medium: 'text-yellow-600 bg-yellow-50',
      low: 'text-green-600 bg-green-50'
    };
    return colors[severity as keyof typeof colors] || 'text-gray-600 bg-gray-50';
  };

  const getDaysUntilExpiry = (warningText: string) => {
    // Simular cálculo de dias até vencimento baseado no texto de aviso
    const match = warningText.match(/(\d{2}\/\d{2}\/\d{4})/);
    if (match) {
      const expiryDate = new Date(match[1].split('/').reverse().join('-'));
      const today = new Date();
      const diffTime = expiryDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays;
    }
    return 0;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Insights de Produtos</h2>
          <p className="text-muted-foreground">Análises e alertas sobre seus produtos</p>
        </div>
        <Badge variant="outline" className="text-sm">
          Atualizado agora
        </Badge>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Próximos ao Vencimento</p>
                  <p className="text-2xl font-bold text-orange-600">{data.expiringProducts.length}</p>
                  <p className="text-xs text-orange-600">Requer atenção</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Mais Escaneados</p>
                  <p className="text-2xl font-bold text-green-600">{data.topScannedProducts.length}</p>
                  <p className="text-xs text-green-600">Top performers</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Sem QR Code</p>
                  <p className="text-2xl font-bold text-red-600">{data.productsWithoutQR.length}</p>
                  <p className="text-xs text-red-600">Pendentes</p>
                </div>
                <QrCode className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Alérgenos Únicos</p>
                  <p className="text-2xl font-bold text-blue-600">{data.allergenAnalysis.length}</p>
                  <p className="text-xs text-blue-600">Identificados</p>
                </div>
                <Shield className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Produtos Próximos ao Vencimento e Sem QR Code */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Produtos Próximos ao Vencimento */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-orange-500" />
                Próximos ao Vencimento
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.expiringProducts.map((product) => {
                  const daysLeft = getDaysUntilExpiry(product.warningText.pt);
                  return (
                    <div key={product.id} className="flex items-center justify-between p-3 rounded-lg bg-orange-50 border border-orange-200">
                      <div className="flex items-center gap-3">
                        <Package className="h-8 w-8 text-orange-600" />
                        <div>
                          <p className="font-medium text-sm">{product.name.pt}</p>
                          <p className="text-xs text-muted-foreground">{product.category}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant="destructive" className="text-xs">
                          {daysLeft > 0 ? `${daysLeft} dias` : 'Vencido'}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
                {data.expiringProducts.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">
                    Nenhum produto próximo ao vencimento
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Produtos Sem QR Code */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="h-5 w-5 text-red-500" />
                Produtos Sem QR Code
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.productsWithoutQR.map((product) => (
                  <div key={product.id} className="flex items-center justify-between p-3 rounded-lg bg-red-50 border border-red-200">
                    <div className="flex items-center gap-3">
                      <Package className="h-8 w-8 text-red-600" />
                      <div>
                        <p className="font-medium text-sm">{product.name.pt}</p>
                        <p className="text-xs text-muted-foreground">{product.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="text-xs border-red-300 text-red-600">
                        Gerar QR
                      </Badge>
                    </div>
                  </div>
                ))}
                {data.productsWithoutQR.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">
                    Todos os produtos possuem QR Code
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Top Produtos Escaneados e Análise de Alérgenos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Produtos Escaneados */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-green-500" />
                Produtos Mais Escaneados
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.topScannedProducts.map((product, index) => (
                  <div key={product.id} className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-600 text-white text-sm font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{product.name.pt}</p>
                        <p className="text-xs text-muted-foreground">{product.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm text-green-600">{product.scans} scans</p>
                      <p className="text-xs text-green-600">+{product.scanGrowth}% este mês</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Análise de Alérgenos */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-blue-500" />
                Análise de Alérgenos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.allergenAnalysis.map((allergen) => (
                  <div key={allergen.allergen} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{allergen.allergen}</span>
                        <Badge 
                          className={`text-xs ${getSeverityColor(allergen.severity)}`}
                          variant="outline"
                        >
                          {allergen.severity}
                        </Badge>
                      </div>
                      <span className="text-sm text-muted-foreground">{allergen.count} produtos</span>
                    </div>
                    <Progress value={allergen.percentage} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}