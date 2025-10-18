import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { 
  Package, QrCode, BarChart3, TrendingUp, 
  AlertTriangle, Settings,
  Plus
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useProducts } from '@/hooks/useProducts';
import { analyticsService } from '@/services/analyticsService';
import { supabase } from '@/lib/supabase';

export default function EnhancedDashboard() {
  const { t, i18n } = useTranslation(['common', 'dashboard']);
  const [simLoading] = useState(false);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [analyticsError, setAnalyticsError] = useState<any>(null);
  const [analyticsData, setAnalyticsData] = useState<any>(null);

  // Buscar produtos reais da empresa
  const { data: productsData, isLoading, error } = useProducts({
    page: 1,
    limit: 8,
    enabled: true,
  });

  useEffect(() => {
    (async () => {
      try {
        setAnalyticsLoading(true);
        setAnalyticsError(null);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Usuário não autenticado');
        const { data, error: ucError } = await supabase
          .from('user_companies')
          .select('company_id')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .single();
        if (ucError || !data?.company_id) throw new Error(ucError?.message || 'Empresa não encontrada');
        const { analytics, error: anError } = await analyticsService.getCompanyAnalytics(data.company_id);
        if (anError) throw new Error(anError.message || 'Erro ao carregar analytics');
        setAnalyticsData(analytics);
      } catch (err) {
        setAnalyticsError(err);
      } finally {
        setAnalyticsLoading(false);
      }
    })();
  }, []);

  const viewsGrowthPercent = React.useMemo(() => {
    const arr = analyticsData?.viewsByDate || [];
    if (!arr.length) return 0;
    const n = arr.length;
    const recent7 = arr.slice(Math.max(n - 7, 0));
    const previous7 = arr.slice(Math.max(n - 14, 0), Math.max(n - 7, 0));
    const sumViews = (list: any[]) => list.reduce((acc, d) => acc + (d.views || 0), 0);
    const a = sumViews(recent7);
    const b = sumViews(previous7);
    if (b === 0) return a > 0 ? 100 : 0;
    return Math.round(((a - b) / b) * 100);
  }, [analyticsData]);

  const scansThisPeriod = React.useMemo(() => {
    const arr = analyticsData?.viewsByDate || [];
    return arr.reduce((acc: number, d: any) => acc + (d.scans || 0), 0);
  }, [analyticsData]);

  const products = (productsData?.products || []).map((p: any) => ({
    id: p.id,
    name: p.name,
    category: p.category || '—',
    date: p.created_at ? new Date(p.created_at).toLocaleDateString(i18n.language) : '—',
    image: Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : null,
  }));

  const totalProducts = productsData?.totalCount ?? 0;

  // Loading state (usa carregamento real do hook, mantém compatibilidade visual)
  if (simLoading || isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header com informações da empresa */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {t('dashboard:headerTitle')}
            </h1>
            <p className="text-muted-foreground mt-1">
              {t('dashboard:headerSubtitle')}
            </p>
          </div>
          
          {/* Informações do plano atual */}
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              {t('dashboard:planPro')}
            </Badge>
            <Link to="/products/new">
              <Button className="bg-gradient-primary hover:opacity-90">
                <Plus className="h-4 w-4 mr-2" />
                {t('common:newProduct')}
              </Button>
            </Link>
          </div>
        </div>
        {/* Métricas principais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Produtos (usa contagem real) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="p-6 hover:shadow-lg transition-shadow bg-gradient-to-br from-blue-50 to-blue-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t('dashboard:productsActive')}</p>
                  <p className="text-3xl font-bold mt-2">{totalProducts}</p>
                  <p className="text-xs text-green-600 mt-1">{t('dashboard:updatedJustNow')}</p>
                </div>
                <Package className="h-8 w-8 text-primary" />
              </div>
            </Card>
          </motion.div>
          {/* Visualizações (dados reais) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="p-6 hover:shadow-lg transition-shadow bg-gradient-to-br from紫purple-50 to-purple-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t('dashboard:views')}</p>
                  <p className="text-3xl font-bold mt-2">{(analyticsData?.totalViews ?? 0).toLocaleString()}</p>
                  <p className="text-xs text-blue-600 mt-1">{analyticsLoading ? t('common:loading') : t('dashboard:last30Days')}</p>
                </div>
                <QrCode className="h-8 w-8 text-accent" />
              </div>
            </Card>
          </motion.div>
          {/* Escaneamentos (dados reais) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="p-6 hover:shadow-lg transition-shadow bg-gradient-to-br from-green-50 to-green-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t('dashboard:scans')}</p>
                  <p className="text-3xl font-bold mt-2">{(analyticsData?.totalScans ?? 0).toLocaleString()}</p>
                  <p className="text-xs text-green-600 mt-1">{analyticsLoading ? t('common:loading') : t('dashboard:recentDelta')}</p>
                </div>
                <BarChart3 className="h-8 w-8 text-green-500" />
              </div>
            </Card>
          </motion.div>
          {/* Crescimento (calculado) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="p-6 hover:shadow-lg transition-shadow bg-gradient-to-br from-orange-50 to-orange-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t('dashboard:growth')}</p>
                  <p className="text-3xl font-bold mt-2">{viewsGrowthPercent >= 0 ? `+${viewsGrowthPercent}%` : `${viewsGrowthPercent}%`}</p>
                  <p className="text-xs text-green-600 mt-1">{t('dashboard:last7Days')}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-orange-500" />
              </div>
            </Card>
          </motion.div>
        </div>
        {/* Uso do plano */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              {t('dashboard:planUsageTitle')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{t('dashboard:planUsageProducts')}</span>
                <span>{Math.min(totalProducts, 50)}/50</span>
              </div>
              <Progress value={Math.min((totalProducts / 50) * 100, 100)} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{t('dashboard:planUsageQRCodes')}</span>
                <span>{Math.min(totalProducts, 500)}/500</span>
              </div>
              <Progress value={Math.min((totalProducts / 500) * 100, 100)} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{t('dashboard:planUsageScansMonth')}</span>
                <span>{Math.min(scansThisPeriod, 10000).toLocaleString()}/10k</span>
              </div>
              <Progress value={Math.min((scansThisPeriod / 10000) * 100, 100)} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{t('dashboard:planUsageStorage')}</span>
                <span>1.2GB/5GB</span>
              </div>
              <Progress value={24} className="h-2" />
            </div>
          </CardContent>
        </Card>
        {/* Conteúdo principal em abas */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">{t('dashboard:tabOverview')}</TabsTrigger>
            <TabsTrigger value="products">{t('common:products')}</TabsTrigger>
            <TabsTrigger value="analytics">{t('dashboard:tabAnalytics')}</TabsTrigger>
            <TabsTrigger value="activity">{t('dashboard:tabActivity')}</TabsTrigger>
          </TabsList>
          {/* Overview */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>{t('dashboard:featuredProductsTitle')}</CardTitle>
                </CardHeader>
                <CardContent>
                  {error && (
                    <div className="text-sm text-red-600 mb-2">{t('dashboard:errorLoadingProducts')}</div>
                  )}
                  <div className="space-y-3">
                    {(products.slice(0, 4)).map((product) => (
                      <div key={product.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="h-8 w-8 object-cover rounded-md border border-border"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          ) : (
                            <Package className="h-4 w-4 text-primary" />
                          )}
                          <div>
                            <p className="font-medium">{product.name}</p>
                            <p className="text-sm text-muted-foreground">{product.category}</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-green-600 border-green-200">
                          {product.date}
                        </Badge>
                      </div>
                    ))}
                    {products.length === 0 && (
                      <div className="text-sm text-muted-foreground">{t('dashboard:noProductsYet')}</div>
                    )}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>{t('dashboard:recentActivityTitle')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { action: t('dashboard:activityCreated'), item: t('dashboard:activityItemNewProduct'), time: t('dashboard:activityTime2m'), color: 'bg-green-500' },
                      { action: t('dashboard:activityScanned'), item: t('dashboard:activityItemCereal'), time: t('dashboard:activityTime5m'), color: 'bg-blue-500' },
                      { action: t('dashboard:activityUpdated'), item: t('dashboard:activityItemProteinBar'), time: t('dashboard:activityTime10m'), color: 'bg-orange-500' }
                    ].map((activity, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                        <div className={`h-2 w-2 ${activity.color} rounded-full`}></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{activity.action}</p>
                          <p className="text-xs text-muted-foreground">{activity.item} • {activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          {/* Produtos */}
          <TabsContent value="products" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{t('dashboard:recentProducts')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products.map((product) => (
                    <Link key={product.id} to={`/products/${product.id}`} className="group">
                      <div className="border border-border rounded-lg p-3 bg-card hover:bg-muted transition-colors">
                        <div className="flex items-center gap-3">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="h-10 w-10 object-cover rounded-md border border-border"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          ) : (
                            <div className="p-2 rounded-lg bg-gradient-primary">
                              <Package className="h-5 w-5 text-primary-foreground" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-medium truncate">{product.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{product.category}</p>
                          </div>
                          <div className="ml-auto text-right">
                            <p className="text-xs text-muted-foreground">{product.date}</p>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                  {products.length === 0 && (
                    <div className="text-sm text-muted-foreground">Nenhum produto encontrado.</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          {/* Analytics */}
          <TabsContent value="analytics">
            <div className="text-sm text-muted-foreground">{t('dashboard:analyticsSoon')}</div>
          </TabsContent>
          {/* Activity */}
          <TabsContent value="activity">
            <div className="text-sm text-muted-foreground">{t('dashboard:activitySoon')}</div>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}