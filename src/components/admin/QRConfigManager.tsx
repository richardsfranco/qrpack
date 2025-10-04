import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Plus, 
  Globe, 
  Settings, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Power,
  PowerOff,
  Copy,
  ExternalLink
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { QRCodeConfig } from '@/types/admin';
import { useToast } from '@/hooks/use-toast';

interface QRConfigManagerProps {
  configs: QRCodeConfig[];
  onRefresh: () => void;
}

export function QRConfigManager({ configs, onRefresh }: QRConfigManagerProps) {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingConfig, setEditingConfig] = useState<QRCodeConfig | null>(null);
  const [formData, setFormData] = useState({
    baseUrl: '',
    description: '',
    isActive: false
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Simular salvamento (substituir por API real)
      if (editingConfig) {
        toast({
          title: "Configuração atualizada",
          description: "A configuração de URL foi atualizada com sucesso.",
        });
      } else {
        toast({
          title: "Configuração criada",
          description: "Nova configuração de URL foi criada com sucesso.",
        });
      }
      
      setIsDialogOpen(false);
      setEditingConfig(null);
      setFormData({ baseUrl: '', description: '', isActive: false });
      onRefresh();
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível salvar a configuração.",
        variant: "destructive"
      });
    }
  };

  const handleEdit = (config: QRCodeConfig) => {
    setEditingConfig(config);
    setFormData({
      baseUrl: config.baseUrl,
      description: config.description,
      isActive: config.isActive
    });
    setIsDialogOpen(true);
  };

  const handleToggleActive = async (configId: string, currentStatus: boolean) => {
    try {
      // Simular toggle (substituir por API real)
      toast({
        title: currentStatus ? "Configuração desativada" : "Configuração ativada",
        description: `A configuração foi ${currentStatus ? 'desativada' : 'ativada'} com sucesso.`,
      });
      onRefresh();
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível alterar o status da configuração.",
        variant: "destructive"
      });
    }
  };

  const handleDelete = async (configId: string) => {
    try {
      // Simular exclusão (substituir por API real)
      toast({
        title: "Configuração removida",
        description: "A configuração foi removida com sucesso.",
        variant: "destructive"
      });
      onRefresh();
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível remover a configuração.",
        variant: "destructive"
      });
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copiado!",
      description: "URL copiada para a área de transferência.",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Configurações de QR Code</CardTitle>
              <CardDescription>
                Gerencie as URLs base para redirecionamento dos QR codes
              </CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Configuração
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingConfig ? 'Editar Configuração' : 'Nova Configuração de URL'}
                  </DialogTitle>
                  <DialogDescription>
                    Configure uma nova URL base para redirecionamento dos QR codes.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="baseUrl">URL Base</Label>
                      <Input
                        id="baseUrl"
                        placeholder="https://exemplo.com"
                        value={formData.baseUrl}
                        onChange={(e) => setFormData({...formData, baseUrl: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="description">Descrição</Label>
                      <Textarea
                        id="description"
                        placeholder="Descrição da configuração..."
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                  <DialogFooter className="mt-6">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit">
                      {editingConfig ? 'Atualizar' : 'Criar'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
      </Card>

      {/* Current Active Config */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Configuração Ativa
          </CardTitle>
          <CardDescription>
            URL atualmente sendo usada para novos QR codes
          </CardDescription>
        </CardHeader>
        <CardContent>
          {configs.find(c => c.isActive) ? (
            <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
              <div>
                <div className="font-medium">{configs.find(c => c.isActive)?.baseUrl}</div>
                <div className="text-sm text-muted-foreground">
                  {configs.find(c => c.isActive)?.description}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-green-100 text-green-800">Ativa</Badge>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => copyToClipboard(configs.find(c => c.isActive)?.baseUrl || '')}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Nenhuma configuração ativa. Os QR codes usarão o domínio atual.
            </div>
          )}
        </CardContent>
      </Card>

      {/* All Configurations */}
      <Card>
        <CardHeader>
          <CardTitle>Todas as Configurações</CardTitle>
          <CardDescription>
            Histórico e gerenciamento de todas as configurações de URL
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>URL Base</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Uso</TableHead>
                  <TableHead>Criado em</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {configs.map((config, index) => (
                  <motion.tr
                    key={config.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{config.baseUrl}</span>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => copyToClipboard(config.baseUrl)}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>{config.description}</TableCell>
                    <TableCell>
                      {config.isActive ? (
                        <Badge className="bg-green-100 text-green-800">Ativa</Badge>
                      ) : (
                        <Badge variant="secondary">Inativa</Badge>
                      )}
                    </TableCell>
                    <TableCell>{config.usageCount.toLocaleString()} QR codes</TableCell>
                    <TableCell>
                      {new Date(config.createdAt).toLocaleDateString('pt-BR')}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Ações</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleEdit(config)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => window.open(config.baseUrl, '_blank')}>
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Abrir URL
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => handleToggleActive(config.id, config.isActive)}
                          >
                            {config.isActive ? (
                              <>
                                <PowerOff className="h-4 w-4 mr-2" />
                                Desativar
                              </>
                            ) : (
                              <>
                                <Power className="h-4 w-4 mr-2" />
                                Ativar
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleDelete(config.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Remover
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}