import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Save, 
  RefreshCw, 
  Globe, 
  Database, 
  Shield, 
  Bell,
  Settings,
  AlertTriangle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { adminService } from '@/services/adminService';

export function SystemSettings() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState({
    // QR Code Settings
    qrBaseUrl: '',
    qrCodeSize: '256',
    qrErrorCorrection: 'M',
    
    // File Upload Settings
    maxFileSize: '5242880',
    allowedFileTypes: 'image/jpeg,image/png,image/webp',
    
    // System Settings
    maintenanceMode: false,
    registrationEnabled: true,
    emailVerificationRequired: false,
    
    // Notification Settings
    emailNotifications: true,
    systemAlerts: true,
    
    // Security Settings
    sessionTimeout: '24',
    passwordMinLength: '8',
    requireStrongPassword: true,
    
    // Analytics
    analyticsEnabled: true,
    dataRetentionDays: '365'
  });

  useEffect(() => {
    loadSystemConfig();
  }, []);

  const loadSystemConfig = async () => {
    try {
      const systemConfig = await adminService.getSystemConfig();
      setConfig(prev => ({ ...prev, ...systemConfig }));
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao carregar configurações",
        variant: "destructive"
      });
    }
  };

  const handleSave = async (section: string) => {
    try {
      setLoading(true);
      await adminService.updateSystemConfig(config);
      toast({
        title: "Sucesso",
        description: `Configurações de ${section} salvas com sucesso`
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao salvar configurações",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTestQRUrl = () => {
    if (config.qrBaseUrl) {
      window.open(`${config.qrBaseUrl}/product/test`, '_blank');
    } else {
      toast({
        title: "Aviso",
        description: "Configure uma URL base primeiro",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">Configurações do Sistema</h2>
        <p className="text-muted-foreground">
          Configure parâmetros globais do sistema
        </p>
      </div>

      <Tabs defaultValue="qr-settings" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="qr-settings">QR Codes</TabsTrigger>
          <TabsTrigger value="system">Sistema</TabsTrigger>
          <TabsTrigger value="security">Segurança</TabsTrigger>
          <TabsTrigger value="notifications">Notificações</TabsTrigger>
        </TabsList>

        {/* QR Code Settings */}
        <TabsContent value="qr-settings">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Configurações de QR Code
              </CardTitle>
              <CardDescription>
                Configure URLs base e parâmetros dos QR codes
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="qrBaseUrl">URL Base para QR Codes</Label>
                  <Input
                    id="qrBaseUrl"
                    placeholder="https://seudominio.com"
                    value={config.qrBaseUrl}
                    onChange={(e) => setConfig({...config, qrBaseUrl: e.target.value})}
                  />
                  <p className="text-xs text-muted-foreground">
                    Deixe vazio para usar o domínio atual automaticamente
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="qrCodeSize">Tamanho do QR Code (px)</Label>
                  <Select value={config.qrCodeSize} onValueChange={(value) => setConfig({...config, qrCodeSize: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="128">128px</SelectItem>
                      <SelectItem value="256">256px</SelectItem>
                      <SelectItem value="512">512px</SelectItem>
                      <SelectItem value="1024">1024px</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="qrErrorCorrection">Correção de Erro</Label>
                  <Select value={config.qrErrorCorrection} onValueChange={(value) => setConfig({...config, qrErrorCorrection: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="L">Baixa (7%)</SelectItem>
                      <SelectItem value="M">Média (15%)</SelectItem>
                      <SelectItem value="Q">Alta (25%)</SelectItem>
                      <SelectItem value="H">Muito Alta (30%)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxFileSize">Tamanho Máximo de Arquivo (bytes)</Label>
                  <Input
                    id="maxFileSize"
                    type="number"
                    value={config.maxFileSize}
                    onChange={(e) => setConfig({...config, maxFileSize: e.target.value})}
                  />
                  <p className="text-xs text-muted-foreground">
                    Atual: {(parseInt(config.maxFileSize) / 1024 / 1024).toFixed(1)}MB
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="allowedFileTypes">Tipos de Arquivo Permitidos</Label>
                <Input
                  id="allowedFileTypes"
                  placeholder="image/jpeg,image/png,image/webp"
                  value={config.allowedFileTypes}
                  onChange={(e) => setConfig({...config, allowedFileTypes: e.target.value})}
                />
              </div>

              <div className="flex items-center gap-4">
                <Button onClick={() => handleSave('QR Code')} disabled={loading}>
                  <Save className="h-4 w-4 mr-2" />
                  Salvar Configurações
                </Button>
                <Button variant="outline" onClick={handleTestQRUrl}>
                  <Globe className="h-4 w-4 mr-2" />
                  Testar URL
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* System Settings */}
        <TabsContent value="system">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Configurações do Sistema
              </CardTitle>
              <CardDescription>
                Configure parâmetros gerais do sistema
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Modo de Manutenção</Label>
                    <p className="text-sm text-muted-foreground">
                      Bloqueia acesso de usuários ao sistema
                    </p>
                  </div>
                  <Switch
                    checked={config.maintenanceMode}
                    onCheckedChange={(checked) => setConfig({...config, maintenanceMode: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Registro Habilitado</Label>
                    <p className="text-sm text-muted-foreground">
                      Permite novos usuários se cadastrarem
                    </p>
                  </div>
                  <Switch
                    checked={config.registrationEnabled}
                    onCheckedChange={(checked) => setConfig({...config, registrationEnabled: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Verificação de Email Obrigatória</Label>
                    <p className="text-sm text-muted-foreground">
                      Usuários devem verificar email antes de usar o sistema
                    </p>
                  </div>
                  <Switch
                    checked={config.emailVerificationRequired}
                    onCheckedChange={(checked) => setConfig({...config, emailVerificationRequired: checked})}
                  />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <Button onClick={() => handleSave('Sistema')} disabled={loading}>
                  <Save className="h-4 w-4 mr-2" />
                  Salvar Configurações
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Configurações de Segurança
              </CardTitle>
              <CardDescription>
                Configure parâmetros de segurança do sistema
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="sessionTimeout">Timeout de Sessão (horas)</Label>
                  <Input
                    id="sessionTimeout"
                    type="number"
                    value={config.sessionTimeout}
                    onChange={(e) => setConfig({...config, sessionTimeout: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="passwordMinLength">Tamanho Mínimo da Senha</Label>
                  <Input
                    id="passwordMinLength"
                    type="number"
                    value={config.passwordMinLength}
                    onChange={(e) => setConfig({...config, passwordMinLength: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Exigir Senha Forte</Label>
                  <p className="text-sm text-muted-foreground">
                    Senha deve conter maiúsculas, minúsculas, números e símbolos
                  </p>
                </div>
                <Switch
                  checked={config.requireStrongPassword}
                  onCheckedChange={(checked) => setConfig({...config, requireStrongPassword: checked})}
                />
              </div>

              <div className="flex items-center gap-4">
                <Button onClick={() => handleSave('Segurança')} disabled={loading}>
                  <Save className="h-4 w-4 mr-2" />
                  Salvar Configurações
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Settings */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Configurações de Notificações
              </CardTitle>
              <CardDescription>
                Configure notificações do sistema
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Notificações por Email</Label>
                    <p className="text-sm text-muted-foreground">
                      Enviar notificações importantes por email
                    </p>
                  </div>
                  <Switch
                    checked={config.emailNotifications}
                    onCheckedChange={(checked) => setConfig({...config, emailNotifications: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Alertas do Sistema</Label>
                    <p className="text-sm text-muted-foreground">
                      Mostrar alertas de sistema na interface
                    </p>
                  </div>
                  <Switch
                    checked={config.systemAlerts}
                    onCheckedChange={(checked) => setConfig({...config, systemAlerts: checked})}
                  />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <Button onClick={() => handleSave('Notificações')} disabled={loading}>
                  <Save className="h-4 w-4 mr-2" />
                  Salvar Configurações
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}