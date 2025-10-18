import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Building, 
  Package, 
  QrCode, 
  TrendingUp, 
  Activity,
  Settings,
  Shield,
  Globe,
  BarChart3,
  UserCheck,
  AlertTriangle
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SystemStats, UserManagement, QRCodeConfig, ActivityLog } from '@/types/admin';
import { AdminStatsCards } from '@/components/admin/AdminStatsCards';
import { UserManagementTable } from '@/components/admin/UserManagementTable';
import { QRConfigManager } from '@/components/admin/QRConfigManager';
import { ActivityLogTable } from '@/components/admin/ActivityLogTable';
import { PlanDistributionChart } from '@/components/admin/PlanDistributionChart';
import { AddUserForm } from '@/components/admin/AddUserForm';

export default function AdminDashboard() {
  const { t } = useTranslation();
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [users, setUsers] = useState<UserManagement[]>([]);
  const [qrConfigs, setQRConfigs] = useState<QRCodeConfig[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      // Simular carregamento de dados (substituir por API real)
      const mockStats: SystemStats = {
        totalUsers: 1247,
        totalCompanies: 892,
        totalProducts: 15634,
        totalQRCodes: 23891,
        activeUsers: 456,
        qrScansToday: 2341,
        qrScansThisMonth: 67823,
        planDistribution: [
          { plan: 'starter', count: 534, percentage: 59.9, revenue: 0 },
          { plan: 'basic', count: 201, percentage: 22.5, revenue: 6030 },
          { plan: 'pro', count: 123, percentage: 13.8, revenue: 12300 },
          { plan: 'enterprise', count: 34, percentage: 3.8, revenue: 17000 }
        ],
        recentActivity: []
      };

      const mockUsers: UserManagement[] = [
        {
          id: '1',
          email: 'empresa@exemplo.com',
          companyName: 'Empresa Exemplo Ltda',
          plan: 'pro',
          status: 'active',
          productsCount: 45,
          qrCodesCount: 67,
          lastActivity: '2024-01-15T10:30:00Z',
          createdAt: '2023-06-15T09:00:00Z',
          totalRevenue: 299.90
        },
        // Mais usuários...
      ];

      const mockQRConfigs: QRCodeConfig[] = [
        {
          id: '1',
          baseUrl: 'https://qrpack.com',
          isActive: true,
          description: 'URL principal de produção',
          createdBy: 'admin@qrpack.com',
          createdAt: '2024-01-01T00:00:00Z',
          usageCount: 15634
        },
        {
          id: '2',
          baseUrl: 'https://staging.qrpack.com',
          isActive: false,
          description: 'URL de teste/staging',
          createdBy: 'admin@qrpack.com',
          createdAt: '2024-01-01T00:00:00Z',
          usageCount: 234
        }
      ];

      setStats(mockStats);
      setUsers(mockUsers);
      setQRConfigs(mockQRConfigs);
    } catch (error) {
      console.error('Erro ao carregar dados administrativos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUserAdded = (u: UserManagement) => {
    setUsers((prev) => [u, ...prev]);
  };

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
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Dashboard Administrativo</h1>
            <p className="text-muted-foreground">
              Gerencie usuários, planos e configurações do sistema
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              <UserCheck className="h-3 w-3 mr-1" />
              Admin Ativo
            </Badge>
          </div>
        </div>

        {/* Stats Cards */}
        {stats && <AdminStatsCards stats={stats} />}

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="users">Usuários</TabsTrigger>
            <TabsTrigger value="qr-config">QR Codes</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="system">Sistema</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Plan Distribution Chart */}
              {stats && (
                <Card>
                  <CardHeader>
                    <CardTitle>Distribuição de Planos</CardTitle>
                    <CardDescription>
                      Distribuição de usuários por tipo de plano
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <PlanDistributionChart data={stats.planDistribution} />
                  </CardContent>
                </Card>
              )}

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle>Atividade Recente</CardTitle>
                  <CardDescription>
                    Últimas ações realizadas no sistema
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">Novo usuário registrado</p>
                        <p className="text-xs text-muted-foreground">empresa@exemplo.com - há 2 minutos</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">QR Code escaneado</p>
                        <p className="text-xs text-muted-foreground">Produto #12345 - há 5 minutos</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <div className="h-2 w-2 bg-orange-500 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">Upgrade de plano</p>
                        <p className="text-xs text-muted-foreground">Basic → Pro - há 10 minutos</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <div className="space-y-6">
              <AddUserForm onAdd={handleUserAdded} />
              <UserManagementTable users={users} onRefresh={loadAdminData} />
            </div>
          </TabsContent>

          {/* QR Config Tab */}
          <TabsContent value="qr-config">
            <QRConfigManager configs={qrConfigs} onRefresh={loadAdminData} />
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Scans de QR Code</CardTitle>
                  <CardDescription>Estatísticas de uso dos QR codes</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span>Hoje</span>
                      <span className="font-bold">{stats?.qrScansToday.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Este mês</span>
                      <span className="font-bold">{stats?.qrScansThisMonth.toLocaleString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Receita por Plano</CardTitle>
                  <CardDescription>Receita mensal por tipo de plano</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {stats?.planDistribution.map((plan) => (
                      <div key={plan.plan} className="flex justify-between items-center">
                        <span className="capitalize">{plan.plan}</span>
                        <span className="font-bold">
                          R$ {plan.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* System Tab */}
          <TabsContent value="system">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Configurações do Sistema</CardTitle>
                  <CardDescription>Configurações gerais da aplicação</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button variant="outline" className="w-full justify-start">
                    <Settings className="h-4 w-4 mr-2" />
                    Configurações Gerais
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Shield className="h-4 w-4 mr-2" />
                    Segurança e Permissões
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Globe className="h-4 w-4 mr-2" />
                    Configurações de URL
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Status do Sistema</CardTitle>
                  <CardDescription>Monitoramento da saúde do sistema</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span>API Status</span>
                      <Badge variant="default" className="bg-green-100 text-green-800">Online</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Database</span>
                      <Badge variant="default" className="bg-green-100 text-green-800">Conectado</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>QR Service</span>
                      <Badge variant="default" className="bg-green-100 text-green-800">Ativo</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}