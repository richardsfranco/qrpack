import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Globe, 
  Building, 
  ExternalLink,
  Search,
  Filter
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { adminService } from '@/services/adminService';
import { QRCodeRedirection } from '@/types/admin';

export function QRRedirectionManager() {
  const { t } = useTranslation('admin');
  const { toast } = useToast();
  const [redirections, setRedirections] = useState<QRCodeRedirection[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'global' | 'company'>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRedirection, setEditingRedirection] = useState<QRCodeRedirection | null>(null);

  const [formData, setFormData] = useState({
    originalUrl: '',
    redirectUrl: '',
    companyId: '',
    isGlobal: true,
    isActive: true,
    description: ''
  });

  useEffect(() => {
    loadRedirections();
  }, []);

  const loadRedirections = async () => {
    try {
      setLoading(true);
      const data = await adminService.getQRRedirections();
      setRedirections(data);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao carregar redirecionamentos",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingRedirection) {
        await adminService.updateQRRedirection(editingRedirection.id, formData);
        toast({
          title: t('admin:success'),
          description: t('admin:redirectionUpdatedSuccess')
        });
      } else {
        await adminService.createQRRedirection({
          ...formData,
          createdBy: 'current-admin-id' // Substituir pelo ID do admin atual
        });
        toast({
          title: t('admin:success'),
          description: t('admin:redirectionCreatedSuccess')
        });
      }
      
      setIsDialogOpen(false);
      setEditingRedirection(null);
      resetForm();
      loadRedirections();
    } catch (error) {
      toast({
        title: t('admin:error'),
        description: t('admin:errorSavingRedirection'),
        variant: "destructive"
      });
    }
  };

  const handleEdit = (redirection: QRCodeRedirection) => {
    setEditingRedirection(redirection);
    setFormData({
      originalUrl: redirection.originalUrl,
      redirectUrl: redirection.redirectUrl,
      companyId: redirection.companyId || '',
      isGlobal: redirection.isGlobal,
      isActive: redirection.isActive,
      description: redirection.description || ''
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t('admin:confirmDeleteRedirection'))) return;
    
    try {
      await adminService.deleteQRRedirection(id);
      toast({
        title: t('admin:success'),
        description: t('admin:redirectionDeletedSuccess')
      });
      loadRedirections();
    } catch (error) {
      toast({
        title: t('admin:error'),
        description: t('admin:errorDeletingRedirection'),
        variant: "destructive"
      });
    }
  };

  const resetForm = () => {
    setFormData({
      originalUrl: '',
      redirectUrl: '',
      companyId: '',
      isGlobal: true,
      isActive: true,
      description: ''
    });
  };

  const filteredRedirections = redirections.filter(redirection => {
    const matchesSearch = redirection.originalUrl.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         redirection.redirectUrl.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         redirection.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterType === 'all' || 
                         (filterType === 'global' && redirection.isGlobal) ||
                         (filterType === 'company' && !redirection.isGlobal);
    
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{t('admin:redirectionManagement')}</h2>
          <p className="text-muted-foreground">
            {t('admin:redirectionManagementDescription')}
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setEditingRedirection(null); }}>
              <Plus className="h-4 w-4 mr-2" />
              {t('admin:newRedirection')}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingRedirection ? t('admin:edit') : t('admin:create')} {t('admin:redirection')}
              </DialogTitle>
              <DialogDescription>
                {t('admin:configureRedirection')}
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="originalUrl">{t('admin:originalUrl')}</Label>
                  <Input
                    id="originalUrl"
                    placeholder={t('admin:originalUrlPlaceholder')}
                    value={formData.originalUrl}
                    onChange={(e) => setFormData({...formData, originalUrl: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="redirectUrl">{t('admin:destinationUrl')}</Label>
                  <Input
                    id="redirectUrl"
                    placeholder={t('admin:destinationUrlPlaceholder')}
                    value={formData.redirectUrl}
                    onChange={(e) => setFormData({...formData, redirectUrl: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  placeholder="Descrição do redirecionamento..."
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="isGlobal"
                    checked={formData.isGlobal}
                    onCheckedChange={(checked) => setFormData({...formData, isGlobal: checked})}
                  />
                  <Label htmlFor="isGlobal">Redirecionamento Global</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Switch
                    id="isActive"
                    checked={formData.isActive}
                    onCheckedChange={(checked) => setFormData({...formData, isActive: checked})}
                  />
                  <Label htmlFor="isActive">Ativo</Label>
                </div>
              </div>

              {!formData.isGlobal && (
                <div className="space-y-2">
                  <Label htmlFor="companyId">Empresa (opcional)</Label>
                  <Input
                    id="companyId"
                    placeholder="ID da empresa"
                    value={formData.companyId}
                    onChange={(e) => setFormData({...formData, companyId: e.target.value})}
                  />
                </div>
              )}

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit">
                  {editingRedirection ? 'Atualizar' : 'Criar'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t('admin:searchByUrlOrDescription')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterType} onValueChange={(value: 'all' | 'global' | 'company') => setFilterType(value)}>
              <SelectTrigger className="w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('admin:all')}</SelectItem>
                <SelectItem value="global">{t('admin:globals')}</SelectItem>
                <SelectItem value="company">{t('admin:byCompany')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Redirections List */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : filteredRedirections.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground">{t('admin:noRedirectionsFound')}</p>
            </CardContent>
          </Card>
        ) : (
          filteredRedirections.map((redirection) => (
            <motion.div
              key={redirection.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="border rounded-lg p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {redirection.isGlobal ? (
                      <Globe className="h-4 w-4 text-blue-500" />
                    ) : (
                      <Building className="h-4 w-4 text-green-500" />
                    )}
                    <Badge variant={redirection.isActive ? 'default' : 'secondary'}>
                      {redirection.isActive ? t('admin:active') : t('admin:inactive')}
                    </Badge>
                    <Badge variant="outline">
                      {redirection.isGlobal ? t('admin:global') : t('admin:company')}
                    </Badge>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium">{t('admin:from')}:</span>
                      <code className="bg-muted px-2 py-1 rounded text-xs">
                        {redirection.originalUrl}
                      </code>
                      <ExternalLink className="h-3 w-3 text-muted-foreground" />
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium">{t('admin:to')}:</span>
                      <code className="bg-muted px-2 py-1 rounded text-xs">
                        {redirection.redirectUrl}
                      </code>
                      <ExternalLink className="h-3 w-3 text-muted-foreground" />
                    </div>
                  </div>
                  
                  {redirection.description && (
                    <p className="text-sm text-muted-foreground mt-2">
                      {redirection.description}
                    </p>
                  )}
                  
                  <div className="text-xs text-muted-foreground mt-2">
                    {t('admin:createdAt')} {new Date(redirection.createdAt).toLocaleString()}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(redirection)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(redirection.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}