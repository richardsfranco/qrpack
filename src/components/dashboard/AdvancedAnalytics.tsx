import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useTranslation } from 'react-i18next';
import { 
  TrendingUp, 
  Package, 
  QrCode, 
  MapPin, 
  Star, 
  Users,
  BarChart3,
  PieChart
} from 'lucide-react';

// Interfaces para os tipos de dados
interface CategoryStats {
  category: string;
  count: number;
  percentage: number;
  growth: number;
}

interface LocationStats {
  location: string;
  scans: number;
  percentage: number;
  country: string;
}

interface GrowthStats {
  period: string;
  products: number;
  qrCodes: number;
  scans: number;
  growthRate: number;
}

interface ProductStats {
  id: string;
  name: string;
  scans: number;
  category: string;
  performance: number;
}

interface PlanUsageStats {
  currentPlan: 'starter' | 'basic' | 'pro' | 'enterprise';
  usage: {
    products: { current: number; limit: number };
    qrCodes: { current: number; limit: number };
    scans: { current: number; limit: number };
    storage: { current: number; limit: number };
  };
  utilizationPercentage: number;
}

interface AnalyticsData {
  // Métricas de Produtos
  totalProducts: number;
  activeProducts: number;
  productsByCategory: CategoryStats[];
  
  // Métricas de QR Codes
  totalQRCodes: number;
  qrScansToday: number;
  qrScansThisMonth: number;
  scansByLocation: LocationStats[];
  
  // Métricas de Crescimento
  monthlyGrowth: GrowthStats;
  topPerformingProducts: ProductStats[];
  
  // Métricas de Uso do Plano
  planUsage: PlanUsageStats;
}

interface AdvancedAnalyticsProps {
  data?: AnalyticsData;
}

// Dados mock para demonstração
const mockData: AnalyticsData = {
  totalProducts: 156,
  activeProducts: 142,
  productsByCategory: [
    { category: 'Alimentos', count: 89, percentage: 57, growth: 12 },
    { category: 'Bebidas', count: 34, percentage: 22, growth: 8 },
    { category: 'Suplementos', count: 23, percentage: 15, growth: 15 },
    { category: 'Outros', count: 10, percentage: 6, growth: -2 }
  ],
  totalQRCodes: 142,
  qrScansToday: 234,
  qrScansThisMonth: 8945,
  scansByLocation: [
    { location: 'São Paulo', scans: 3245, percentage: 36, country: 'BR' },
    { location: 'Rio de Janeiro', scans: 2156, percentage: 24, country: 'BR' },
    { location: 'Belo Horizonte', scans: 1789, percentage: 20, country: 'BR' },
    { location: 'Brasília', scans: 1234, percentage: 14, country: 'BR' },
    { location: 'Outros', scans: 521, percentage: 6, country: 'BR' }
  ],
  monthlyGrowth: {
    period: 'Janeiro 2024',
    products: 23,
    qrCodes: 19,
    scans: 2345,
    growthRate: 18.5
  },
  topPerformingProducts: [
    { id: '1', name: 'Biscoito Integral Premium', scans: 1234, category: 'Alimentos', performance: 95 },
    { id: '2', name: 'Suco Natural Detox', scans: 987, category: 'Bebidas', performance: 88 },
    { id: '3', name: 'Whey Protein Gold', scans: 756, category: 'Suplementos', performance: 82 },
    { id: '4', name: 'Granola Artesanal', scans: 654, category: 'Alimentos', performance: 78 },
    { id: '5', name: 'Água Mineral Premium', scans: 543, category: 'Bebidas', performance: 72 }
  ],
  planUsage: {
    currentPlan: 'pro',
    usage: {
      products: { current: 156, limit: 500 },
      qrCodes: { current: 142, limit: 500 },
      scans: { current: 8945, limit: 50000 },
      storage: { current: 2.3, limit: 10 }
    },
    utilizationPercentage: 31
  }
};

export function AdvancedAnalytics({ data = mockData }: AdvancedAnalyticsProps) {
  const { t } = useTranslation(['dashboard', 'common']);

  const getPlanColor = (plan: string) => {
    const colors = {
      starter: 'bg-gray-500',
      basic: 'bg-blue-500',
      pro: 'bg-purple-500',
      enterprise: 'bg-yellow-500'
    };
    return colors[plan as keyof typeof colors] || 'bg-gray-500';
  };

  const getPerformanceColor = (performance: number) => {
    if (performance >= 90) return 'text-green-600';
    if (performance >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Análise Avançada</h2>
          <p className="text-muted-foreground">Métricas detalhadas e insights do seu negócio</p>
        </div>
        <Badge variant="outline" className="text-sm">
          Atualizado há 5 min
        </Badge>
      </div>

      {/* Métricas Principais */}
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
                  <p className="text-sm text-muted-foreground">Total de Produtos</p>
                  <p className="text-2xl font-bold">{data.totalProducts}</p>
                  <p className="text-xs text-green-600">+{data.monthlyGrowth.products} este mês</p>
                </div>
                <Package className="h-8 w-8 text-blue-500" />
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
                  <p className="text-sm text-muted-foreground">QR Codes Ativos</p>
                  <p className="text-2xl font-bold">{data.totalQRCodes}</p>
                  <p className="text-xs text-green-600">+{data.monthlyGrowth.qrCodes} este mês</p>
                </div>
                <QrCode className="h-8 w-8 text-purple-500" />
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
                  <p className="text-sm text-muted-foreground">Scans Hoje</p>
                  <p className="text-2xl font-bold">{data.qrScansToday}</p>
                  <p className="text-xs text-blue-600">Este mês: {data.qrScansThisMonth.toLocaleString()}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-500" />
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
                  <p className="text-sm text-muted-foreground">Taxa de Crescimento</p>
                  <p className="text-2xl font-bold">{data.monthlyGrowth.growthRate}%</p>
                  <p className="text-xs text-green-600">Mensal</p>
                </div>
                <BarChart3 className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Produtos por Categoria */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Produtos por Categoria
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.productsByCategory.map((category, index) => (
                <div key={category.category} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{category.category}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">{category.count} produtos</span>
                      <Badge 
                        variant={category.growth > 0 ? "default" : "destructive"}
                        className="text-xs"
                      >
                        {category.growth > 0 ? '+' : ''}{category.growth}%
                      </Badge>
                    </div>
                  </div>
                  <Progress value={category.percentage} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Top Produtos e Localização */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Produtos */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5" />
                Top Produtos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.topPerformingProducts.map((product, index) => (
                  <div key={product.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm">{product.scans} scans</p>
                      <p className={`text-xs ${getPerformanceColor(product.performance)}`}>
                        {product.performance}% performance
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Scans por Localização */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Scans por Localização
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.scansByLocation.map((location) => (
                  <div key={location.location} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{location.location}</span>
                      <span className="text-sm text-muted-foreground">{location.scans.toLocaleString()} scans</span>
                    </div>
                    <Progress value={location.percentage} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Uso do Plano */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Uso do Plano
              <Badge className={`ml-2 ${getPlanColor(data.planUsage.currentPlan)} text-white`}>
                {data.planUsage.currentPlan.toUpperCase()}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Produtos</span>
                  <span>{data.planUsage.usage.products.current}/{data.planUsage.usage.products.limit}</span>
                </div>
                <Progress 
                  value={(data.planUsage.usage.products.current / data.planUsage.usage.products.limit) * 100} 
                  className="h-2" 
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>QR Codes</span>
                  <span>{data.planUsage.usage.qrCodes.current}/{data.planUsage.usage.qrCodes.limit}</span>
                </div>
                <Progress 
                  value={(data.planUsage.usage.qrCodes.current / data.planUsage.usage.qrCodes.limit) * 100} 
                  className="h-2" 
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Scans</span>
                  <span>{data.planUsage.usage.scans.current.toLocaleString()}/{data.planUsage.usage.scans.limit.toLocaleString()}</span>
                </div>
                <Progress 
                  value={(data.planUsage.usage.scans.current / data.planUsage.usage.scans.limit) * 100} 
                  className="h-2" 
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Armazenamento</span>
                  <span>{data.planUsage.usage.storage.current}GB/{data.planUsage.usage.storage.limit}GB</span>
                </div>
                <Progress 
                  value={(data.planUsage.usage.storage.current / data.planUsage.usage.storage.limit) * 100} 
                  className="h-2" 
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}