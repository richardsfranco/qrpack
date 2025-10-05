import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { Package, Plus, BarChart3, QrCode } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function Dashboard() {
  const { t } = useTranslation(['common', 'dashboard']);
  
  // Simular sessão da empresa
  useEffect(() => {
    localStorage.setItem('companySession', 'true');
  }, []);
  
  const stats = [
    { label: t('dashboard:registeredProducts'), value: '12', icon: Package, color: 'text-primary' },
    { label: t('dashboard:generatedQRCodes'), value: '45', icon: QrCode, color: 'text-accent' },
    { label: t('dashboard:views'), value: '1.2k', icon: BarChart3, color: 'text-green-500' },
  ];
  
  const recentProducts = [
    { id: '1', name: 'Biscoito Integral', category: 'Alimentos', date: '2024-01-15' },
    { id: '2', name: 'Cereal Matinal', category: 'Alimentos', date: '2024-01-14' },
    { id: '3', name: 'Barra de Proteína', category: 'Suplementos', date: '2024-01-13' },
  ];
  
  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{t('common:dashboard')}</h1>
            <p className="text-muted-foreground mt-1">
              {t('dashboard:managePackagingAndQRCodes')}
            </p>
          </div>
          <Link to="/products/new">
            <Button className="bg-gradient-primary hover:opacity-90">
              <Plus className="h-4 w-4 mr-2" />
              {t('common:newProduct')}
            </Button>
          </Link>
        </div>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="p-6 hover:shadow-lg transition-shadow bg-gradient-card">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                      <p className="text-3xl font-bold mt-2">{stat.value}</p>
                    </div>
                    <div className={`p-3 rounded-lg bg-card ${stat.color}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
        
        {/* Recent Products */}
        <Card className="p-6 bg-gradient-card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">{t('dashboard:recentProducts')}</h2>
            <Link to="/products">
              <Button variant="outline" size="sm">
                {t('common:viewAll')}
              </Button>
            </Link>
          </div>
          
          <div className="space-y-3">
            {recentProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center justify-between p-4 rounded-lg bg-card hover:bg-muted transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-gradient-primary">
                    <Package className="h-4 w-4 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-muted-foreground">{product.category}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">{product.date}</p>
                  <Link to={`/products/${product.id}`}>
                    <Button variant="ghost" size="sm" className="mt-1">
                      {t('common:view')}
                    </Button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}