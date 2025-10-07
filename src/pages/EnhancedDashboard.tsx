import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { 
  Package, QrCode, BarChart3, TrendingUp, 
  AlertTriangle, MapPin, Calendar, Settings,
  Plus, Eye
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function EnhancedDashboard() {
  const { t } = useTranslation(['common', 'dashboard']);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simular carregamento
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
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
              Dashboard Avançado
            </h1>
            <p className="text-muted-foreground mt-1">
              Gerencie suas embalagens e QR Codes com insights avançados
            </p>
          </div>
          
          {/* Informações do plano atual */}
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              Plano Pro
            </Badge>
            <Link to="/products/new">
              <Button className="bg-gradient-primary hover:opacity-90">
                <Plus className="h-4 w-4 mr-2" />
                Nova Embalagem
              </Button>
            </Link>
          </div>
        </div>

        {/* Alertas inteligentes */}
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium text-orange-800">
                  Você está próximo do limite do seu plano
                </p>
                <p className="text-xs text-orange-600">
                  47/50 produtos cadastrados. Considere fazer upgrade para continuar crescendo.
                </p>
              </div>
              <Button variant="outline" size="sm" className="ml-auto">
                Fazer Upgrade
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Métricas principais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Produtos */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="p-6 hover:shadow-lg transition-shadow bg-gradient-to-br from-blue-50 to-blue-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Produtos Ativos</p>
                  <p className="text-3xl font-bold mt-2">47</p>
                  <p className="text-xs text-green-600 mt-1">+3 este mês</p>
                </div>
                <Package className="h-8 w-8 text-primary" />
              </div>
            </Card>
          </motion.div>

          {/* QR Codes */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="p-6 hover:shadow-lg transition-shadow bg-gradient-to-br from-purple-50 to-purple-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">QR Codes Gerados</p>
                  <p className="text-3xl font-bold mt-2">89</p>
                  <p className="text-xs text-blue-600 mt-1">+12 esta semana</p>
                </div>
                <QrCode className="h-8 w-8 text-accent" />
              </div>
            </Card>
          </motion.div>

          {/* Escaneamentos */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="p-6 hover:shadow-lg transition-shadow bg-gradient-to-br from-green-50 to-green-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Escaneamentos</p>
                  <p className="text-3xl font-bold mt-2">2.4k</p>
                  <p className="text-xs text-green-600 mt-1">+18% vs mês anterior</p>
                </div>
                <BarChart3 className="h-8 w-8 text-green-500" />
              </div>
            </Card>
          </motion.div>

          {/* Crescimento */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="p-6 hover:shadow-lg transition-shadow bg-gradient-to-br from-orange-50 to-orange-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Crescimento</p>
                  <p className="text-3xl font-bold mt-2">+24%</p>
                  <p className="text-xs text-green-600 mt-1">Últimos 30 dias</p>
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
              Uso do Plano Pro
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Produtos</span>
                <span>47/50</span>
              </div>
              <Progress value={94} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>QR Codes</span>
                <span>89/500</span>
              </div>
              <Progress value={18} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Escaneamentos (mês)</span>
                <span>2.4k/10k</span>
              </div>
              <Progress value={24} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Armazenamento</span>
                <span>1.2GB/5GB</span>
              </div>
              <Progress value={24} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Conteúdo principal em abas */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="products">Produtos</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="activity">Atividade</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Produtos em destaque */}
              <Card>
                <CardHeader>
                  <CardTitle>Produtos em Destaque</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { name: 'Biscoito Integral', scans: 245, trend: '+12%' },
                      { name: 'Cereal Matinal', scans: 189, trend: '+8%' },
                      { name: 'Barra de Proteína', scans: 156, trend: '+15%' }
                    ].map((product, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Package className="h-4 w-4 text-primary" />
                          <div>
                            <p className="font-medium">{product.name}</p>
                            <p className="text-sm text-muted-foreground">{product.scans} escaneamentos</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-green-600 border-green-200">
                          {product.trend}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              {/* Atividade recente */}
              <Card>
                <CardHeader>
                  <CardTitle>Atividade Recente</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { action: 'Produto criado', item: 'Biscoito Integral', time: '2 min atrás', color: 'bg-green-500' },
                      { action: 'QR Code escaneado', item: 'Cereal Matinal', time: '5 min atrás', color: 'bg-blue-500' },
                      { action: 'Produto atualizado', item: 'Barra de Proteína', time: '10 min atrás', color: 'bg-orange-500' }
                    ].map((activity, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                        <div className={`h-2 w-2 ${activity.color} rounded-full`}></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{activity.action}</p>
                          <p className="text-xs text-muted-foreground">{activity.item} - {activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="products">
            <Card>
              <CardHeader>
                <CardTitle>Gestão de Produtos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Funcionalidade em desenvolvimento. Em breve você terá insights avançados sobre seus produtos.
                  </p>
                  <Link to="/products">
                    <Button className="mt-4">
                      <Eye className="h-4 w-4 mr-2" />
                      Ver Lista de Produtos
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Escaneamentos por Período</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Gráficos avançados em desenvolvimento
                    </p>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Localização dos Escaneamentos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Mapa de calor em desenvolvimento
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="activity">
            <Card>
              <CardHeader>
                <CardTitle>Log de Atividades</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { time: '14:30', action: 'Produto "Biscoito Integral" foi criado', user: 'Você' },
                    { time: '14:25', action: 'QR Code foi escaneado 15 vezes', user: 'Sistema' },
                    { time: '14:20', action: 'Receita foi adicionada ao produto "Cereal Matinal"', user: 'Você' },
                    { time: '14:15', action: 'Imagem foi atualizada no produto "Barra de Proteína"', user: 'Você' },
                    { time: '14:10', action: 'Novo ingrediente "Aveia Integral" foi cadastrado', user: 'Você' }
                  ].map((log, index) => (
                    <div key={index} className="flex items-start gap-4 p-4 border rounded-lg">
                      <div className="text-sm text-muted-foreground min-w-[60px]">
                        {log.time}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm">{log.action}</p>
                        <p className="text-xs text-muted-foreground">por {log.user}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}