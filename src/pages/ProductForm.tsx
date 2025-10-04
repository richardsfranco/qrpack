import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Plus, Trash2, Save, QrCode, Package, Scale, ChefHat, Settings, Building, ArrowRight, ArrowLeft, ToggleLeft, ToggleRight, Info } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { MultiLanguageInput } from '@/components/product/MultiLanguageInput';
import { MultiLanguageImageUpload } from '@/components/product/MultiLanguageImageUpload';
import { ImageUpload } from '@/components/product/ImageUpload';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Product, AssemblyStep, LocalizedText, Manufacturer } from '@/types/product';
import { Company } from '@/types/company';
import { QRCodeSVG } from 'qrcode.react';
import { Textarea } from '@/components/ui/textarea';

export default function ProductForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  
  // Simular sessão da empresa
  useEffect(() => {
    localStorage.setItem('companySession', 'true');
  }, []);
  
  const emptyLocalizedText: LocalizedText = { pt: '', en: '', es: '' };
  
  // Definir a ordem das abas
  const tabOrder = ['basic', 'legal', 'recipe', 'assembly', 'manufacturer'];
  
  // Categorias predefinidas
  const [categories, setCategories] = useState<string[]>([
    'Alimentos',
    'Bebidas',
    'Suplementos',
    'Cosméticos',
    'Produtos de Limpeza',
    'Eletrônicos',
    'Brinquedos',
    'Roupas',
    'Medicamentos',
  ]);
  
  const [formData, setFormData] = useState<Partial<Product>>({
    name: emptyLocalizedText,
    category: '',
    productImage: '',
    netWeight: emptyLocalizedText,
    nutritionalInfo: emptyLocalizedText,
    ingredients: emptyLocalizedText,
    allergens: emptyLocalizedText,
    warningText: emptyLocalizedText,
    assemblySteps: [],
    manufacturer: {
      name: '',
      address: '',
      website: '',
      logo: '',
      taxId: '',
      isCompanyData: true
    },
    recipe: {
      title: emptyLocalizedText,
      ingredients: emptyLocalizedText,
      instructions: emptyLocalizedText,
    }
  });
  
  const [showQRCode, setShowQRCode] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [useCompanyData, setUseCompanyData] = useState(true);
  
  // Dados simulados da empresa (em produção, viriam de um contexto/API)
  const companyData: Company = {
    id: '1',
    name: 'Empresa Exemplo Ltda',
    taxId: '12.345.678/0001-90',
    primaryLanguage: 'pt',
    zipCode: '01234-567',
    street: 'Rua das Indústrias',
    number: '123',
    complement: 'Galpão A',
    city: 'São Paulo',
    state: 'SP',
    country: 'BR',
    contactEmail: 'contato@empresa.com',
    supportEmail: 'suporte@empresa.com',
    website: 'www.empresa.com',
    plan: 'pro'
  };
  
  // Função para carregar dados da empresa
  const loadCompanyData = () => {
    const fullAddress = `${companyData.street}, ${companyData.number}${companyData.complement ? ', ' + companyData.complement : ''} - ${companyData.city}, ${companyData.state} - CEP: ${companyData.zipCode}`;
    
    setFormData(prev => ({
      ...prev,
      manufacturer: {
        name: companyData.name,
        address: fullAddress,
        website: companyData.website || '',
        logo: '', // Logo seria carregado do contexto da empresa
        taxId: companyData.taxId,
        isCompanyData: true
      }
    }));
  };

  // Função para alternar entre dados da empresa e dados personalizados
  const toggleCompanyData = (useCompany: boolean) => {
    setUseCompanyData(useCompany);
    
    if (useCompany) {
      loadCompanyData();
    } else {
      // Limpar dados para permitir entrada manual
      setFormData(prev => ({
        ...prev,
        manufacturer: {
          name: '',
          address: '',
          website: '',
          logo: '',
          taxId: '',
          isCompanyData: false
        }
      }));
    }
  };

  // Carregar dados da empresa na inicialização e verificar duplicação
  useEffect(() => {
    // Verificar se é uma duplicação
    const urlParams = new URLSearchParams(window.location.search);
    const isDuplicate = urlParams.get('duplicate') === 'true';
    
    if (isDuplicate) {
      const productToDuplicate = localStorage.getItem('productToDuplicate');
      if (productToDuplicate) {
        try {
          const duplicateData = JSON.parse(productToDuplicate);
          // Remover ID e outras propriedades que não devem ser duplicadas
          const { id, qrGenerated, date, ...productData } = duplicateData;
          
          setFormData(prev => ({
            ...prev,
            ...productData
          }));
          
          // Limpar dados de duplicação do localStorage
          localStorage.removeItem('productToDuplicate');
          
          toast({
            title: "Produto carregado para duplicação",
            description: "Os dados do produto foram carregados. Faça as alterações necessárias e salve.",
          });
        } catch (error) {
          console.error('Erro ao carregar dados para duplicação:', error);
          toast({
            title: "Erro",
            description: "Não foi possível carregar os dados do produto para duplicação.",
            variant: "destructive",
          });
        }
      }
    } else if (useCompanyData) {
      loadCompanyData();
    }
  }, []);

  const addAssemblyStep = () => {
    const newStep: AssemblyStep = {
      id: Date.now().toString(),
      text: emptyLocalizedText,
    };
    setFormData({
      ...formData,
      assemblySteps: [...(formData.assemblySteps || []), newStep]
    });
  };
  
  const removeAssemblyStep = (id: string) => {
    setFormData({
      ...formData,
      assemblySteps: formData.assemblySteps?.filter(step => step.id !== id)
    });
  };
  
  const updateAssemblyStep = (id: string, field: 'text' | 'image', value: any) => {
    setFormData({
      ...formData,
      assemblySteps: formData.assemblySteps?.map(step =>
        step.id === id ? { ...step, [field]: value } : step
      )
    });
  };
  

  
  const downloadQRCode = () => {
    const svg = document.querySelector('#qr-code-svg');
    if (svg) {
      const svgData = new XMLSerializer().serializeToString(svg);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        
        const pngFile = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.download = 'qr-code.png';
        downloadLink.href = pngFile;
        downloadLink.click();
      };
      
      img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
    }
  };
  
  const addCategory = () => {
    if (newCategory.trim() && !categories.includes(newCategory.trim())) {
      setCategories([...categories, newCategory.trim()]);
      setFormData({ ...formData, category: newCategory.trim() });
      setNewCategory('');
      setShowCategoryDialog(false);
      toast({
        title: "Categoria adicionada",
        description: `A categoria "${newCategory.trim()}" foi adicionada com sucesso.`,
      });
    }
  };

  const validateRequiredFields = () => {
    const hasValidName = formData.name && 
      (formData.name.pt.trim() || formData.name.en.trim() || formData.name.es.trim());
    
    return hasValidName;
  };
  
  const handleNextTab = () => {
    const currentIndex = tabOrder.indexOf(activeTab);
    if (currentIndex < tabOrder.length - 1) {
      setActiveTab(tabOrder[currentIndex + 1]);
    }
  };
  
  const handlePrevTab = () => {
    const currentIndex = tabOrder.indexOf(activeTab);
    if (currentIndex > 0) {
      setActiveTab(tabOrder[currentIndex - 1]);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const currentIndex = tabOrder.indexOf(activeTab);
    
    // Se não estiver na última aba, navegar para a próxima
    if (currentIndex < tabOrder.length - 1) {
      handleNextTab();
      return;
    }
    
    // Se estiver na última aba, executar o fluxo unificado
    await handleSaveAndGenerateQR();
  };

  // Função unificada que salva, gera QR Code e exibe o modal
  const handleSaveAndGenerateQR = async () => {
    // 1. Validar campos obrigatórios
    if (!validateRequiredFields()) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha o nome do produto em pelo menos um idioma",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);

    try {
      // 2. Salvar no banco de dados (simulação)
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 3. Gerar QR Code
      const productId = Date.now().toString();
      const url = `${window.location.origin}/product/${productId}?preview=true`;
      setQrCodeUrl(url);
      
      // 4. Exibir modal com QR Code
      setShowQRCode(true);
      
      toast({
        title: "Sucesso!",
        description: "Produto salvo e QR Code gerado com sucesso!",
      });
      
    } catch (error) {
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao processar o produto. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Função para obter o texto do botão baseado na aba atual
  const getButtonText = () => {
    const currentIndex = tabOrder.indexOf(activeTab);
    if (currentIndex < tabOrder.length - 1) {
      const nextTabName = {
        'legal': 'Informações Legais',
        'recipe': 'Receita',
        'assembly': 'Montagem',
        'manufacturer': 'Fabricante'
      }[tabOrder[currentIndex + 1]];
      return `Próximo: ${nextTabName}`;
    }
    return 'Salvar Produto';
  };

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-center mb-8">
            <motion.div
              className="inline-flex items-center justify-center w-16 h-16 bg-gradient-primary rounded-full mb-4"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Package className="h-10 w-10 text-primary-foreground" />
            </motion.div>
            <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              {t('newProduct')}
            </h1>
            <p className="text-muted-foreground mt-2">
              Cadastre uma nova embalagem com todas as informações necessárias
            </p>
          </div>

          <Card className="shadow-lg bg-card/95 backdrop-blur">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="basic" className="flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Dados Básicos
                </TabsTrigger>
                <TabsTrigger value="legal" className="flex items-center gap-2">
                  <Scale className="h-4 w-4" />
                  Informações Legais
                </TabsTrigger>
                <TabsTrigger value="recipe" className="flex items-center gap-2">
                  <ChefHat className="h-4 w-4" />
                  Receita
                </TabsTrigger>
                <TabsTrigger value="assembly" className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  Montagem
                </TabsTrigger>
                <TabsTrigger value="manufacturer" className="flex items-center gap-2">
                  <Building className="h-4 w-4" />
                  Fabricante
                </TabsTrigger>
              </TabsList>

              {/* Etapa 1: Dados Básicos */}
              <TabsContent value="basic">
                <CardHeader>
                  <CardTitle>Dados Básicos do Produto</CardTitle>
                  <CardDescription>Informações essenciais sobre o produto</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <MultiLanguageInput
                    label={t('productName')}
                    value={formData.name!}
                    onChange={(value) => setFormData({ ...formData, name: value })}
                    required
                  />
                  
                  <div className="space-y-2">
                    <Label htmlFor="category">Categoria do Produto</Label>
                    <div className="flex gap-2">
                      <Select
                        value={formData.category}
                        onValueChange={(value) => setFormData({ ...formData, category: value })}
                      >
                        <SelectTrigger className="flex-1 bg-card border-input">
                          <SelectValue placeholder="Selecione uma categoria" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Dialog open={showCategoryDialog} onOpenChange={setShowCategoryDialog}>
                        <DialogTrigger asChild>
                          <Button type="button" variant="outline" size="icon">
                            <Plus className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Adicionar Nova Categoria</DialogTitle>
                            <DialogDescription>
                              Digite o nome da nova categoria que deseja adicionar.
                            </DialogDescription>
                          </DialogHeader>
                          <Input
                            value={newCategory}
                            onChange={(e) => setNewCategory(e.target.value)}
                            placeholder="Nome da categoria"
                            onKeyDown={(e) => e.key === 'Enter' && addCategory()}
                          />
                          <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setShowCategoryDialog(false)}>
                              Cancelar
                            </Button>
                            <Button type="button" onClick={addCategory}>
                              Adicionar
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>

                  <ImageUpload
                    label="Imagem da Embalagem"
                    value={formData.productImage}
                    onChange={(value) => setFormData({ ...formData, productImage: value })}
                    required
                  />
                </CardContent>
              </TabsContent>

              {/* Etapa 2: Informações Legais */}
              <TabsContent value="legal">
                <CardHeader>
                  <CardTitle>Informações Legais (Opcional)</CardTitle>
                  <CardDescription>Dados nutricionais, ingredientes e informações legais</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <MultiLanguageInput
                    label="Peso Líquido"
                    value={formData.netWeight!}
                    onChange={(value) => setFormData({ ...formData, netWeight: value })}
                  />
                  
                  <MultiLanguageImageUpload
                    label="Tabelas Nutricionais (Imagens)"
                    value={formData.nutritionalInfo!}
                    onChange={(value) => setFormData({ ...formData, nutritionalInfo: value })}
                    required
                  />
                  
                  <MultiLanguageInput
                    label="Ingredientes"
                    value={formData.ingredients!}
                    onChange={(value) => setFormData({ ...formData, ingredients: value })}
                    type="textarea"
                  />
                  
                  <MultiLanguageInput
                    label="Alérgenos"
                    value={formData.allergens!}
                    onChange={(value) => setFormData({ ...formData, allergens: value })}
                    type="textarea"
                  />
                  
                  <MultiLanguageInput
                    label="Avisos e Advertências"
                    value={formData.warningText!}
                    onChange={(value) => setFormData({ ...formData, warningText: value })}
                    type="textarea"
                  />
                </CardContent>
              </TabsContent>

              {/* Etapa 3: Receita */}
              <TabsContent value="recipe">
                <CardHeader>
                  <CardTitle>Receita (Opcional)</CardTitle>
                  <CardDescription>Adicione uma receita relacionada ao produto</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <MultiLanguageInput
                    label="Título da Receita"
                    value={formData.recipe?.title!}
                    onChange={(value) => setFormData({ 
                      ...formData, 
                      recipe: { ...formData.recipe!, title: value }
                    })}
                  />
                  
                  <MultiLanguageInput
                    label="Ingredientes da Receita"
                    value={formData.recipe?.ingredients!}
                    onChange={(value) => setFormData({ 
                      ...formData, 
                      recipe: { ...formData.recipe!, ingredients: value }
                    })}
                    type="textarea"
                  />
                  
                  <MultiLanguageInput
                    label="Modo de Preparo"
                    value={formData.recipe?.instructions!}
                    onChange={(value) => setFormData({ 
                      ...formData, 
                      recipe: { ...formData.recipe!, instructions: value }
                    })}
                    type="textarea"
                  />
                </CardContent>
              </TabsContent>

              {/* Etapa 4: Montagem */}
              <TabsContent value="assembly">
                <CardHeader>
                  <CardTitle>Etapas de Montagem (Opcional)</CardTitle>
                  <CardDescription>Adicione instruções passo a passo para montagem</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold">Etapas</h3>
                    <Button
                      type="button"
                      onClick={addAssemblyStep}
                      className="bg-gradient-primary hover:opacity-90"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Adicionar Etapa
                    </Button>
                  </div>
                  
                  <div className="space-y-4">
                    {formData.assemblySteps?.map((step, index) => (
                      <motion.div
                        key={step.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 border rounded-lg bg-card/50 space-y-4"
                      >
                        <div className="flex justify-between items-center">
                          <h3 className="font-medium">Etapa {index + 1}</h3>
                          <Button
                            type="button"
                            onClick={() => removeAssemblyStep(step.id)}
                            variant="destructive"
                            size="sm"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        <MultiLanguageInput
                          label="Texto da etapa"
                          value={step.text}
                          onChange={(value) => updateAssemblyStep(step.id, 'text', value)}
                          type="textarea"
                        />
                        
                        <ImageUpload
                          label="Imagem ilustrativa"
                          value={step.image}
                          onChange={(value) => updateAssemblyStep(step.id, 'image', value)}
                        />
                      </motion.div>
                    ))}
                    
                    {formData.assemblySteps?.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>Nenhuma etapa adicionada.</p>
                        <p className="text-sm">Clique em "Adicionar Etapa" para começar.</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </TabsContent>

              {/* Etapa 5: Fabricante e QR Code */}
              <TabsContent value="manufacturer">
                <CardHeader>
                  <CardTitle>Dados do Fabricante</CardTitle>
                  <CardDescription>Configure as informações do fabricante do produto</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Toggle para usar dados da empresa */}
                  <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Building className="h-5 w-5 text-primary" />
                      <div>
                        <h3 className="font-medium">Usar dados da empresa cadastrada</h3>
                        <p className="text-sm text-muted-foreground">
                          {useCompanyData ? 'Usando dados da empresa' : 'Inserir dados personalizados'}
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleCompanyData(!useCompanyData)}
                      className="flex items-center space-x-2"
                    >
                      {useCompanyData ? (
                        <ToggleRight className="h-5 w-5 text-primary" />
                      ) : (
                        <ToggleLeft className="h-5 w-5 text-muted-foreground" />
                      )}
                      <span className="text-sm">
                        {useCompanyData ? 'Ativado' : 'Desativado'}
                      </span>
                    </Button>
                  </div>

                  {/* Informações sobre produtos terceirizados */}
                  {!useCompanyData && (
                    <div className="flex items-start space-x-3 p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                      <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-blue-900 dark:text-blue-100">Produto Terceirizado</h4>
                        <p className="text-sm text-blue-700 dark:text-blue-300">
                          Para produtos terceirizados, é obrigatório informar o CNPJ do fabricante real.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Campos do fabricante */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="manufacturerName">Nome do Fabricante *</Label>
                      <Input
                        id="manufacturerName"
                        value={formData.manufacturer?.name || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          manufacturer: { ...prev.manufacturer!, name: e.target.value }
                        }))}
                        className="bg-card border-input"
                        required
                        disabled={useCompanyData}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="manufacturerAddress">Endereço do Fabricante *</Label>
                      <Textarea
                        id="manufacturerAddress"
                        value={formData.manufacturer?.address || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          manufacturer: { ...prev.manufacturer!, address: e.target.value }
                        }))}
                        className="bg-card border-input min-h-[80px]"
                        required
                        disabled={useCompanyData}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="manufacturerWebsite">Website do Fabricante</Label>
                      <Input
                        id="manufacturerWebsite"
                        value={formData.manufacturer?.website || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          manufacturer: { ...prev.manufacturer!, website: e.target.value }
                        }))}
                        placeholder="https://www.exemplo.com"
                        className="bg-card border-input"
                        disabled={useCompanyData}
                      />
                    </div>

                    {/* CNPJ do fabricante (apenas para produtos terceirizados) */}
                    {!useCompanyData && (
                      <div className="space-y-2">
                        <Label htmlFor="manufacturerTaxId">CNPJ do Fabricante *</Label>
                        <Input
                          id="manufacturerTaxId"
                          value={formData.manufacturer?.taxId || ''}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            manufacturer: { ...prev.manufacturer!, taxId: e.target.value }
                          }))}
                          placeholder="00.000.000/0000-00"
                          className="bg-card border-input"
                          required
                        />
                      </div>
                    )}

                    {/* Logo do fabricante */}
                    <div className="space-y-2">
                      <Label>Logo do Fabricante</Label>
                      <ImageUpload
                        value={formData.manufacturer?.logo || ''}
                        onChange={(value) => setFormData(prev => ({
                          ...prev,
                          manufacturer: { ...prev.manufacturer!, logo: value }
                        }))}
                        disabled={useCompanyData}
                      />
                    </div>
                  </div>
                  
                  <div className="pt-6 border-t">
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg border border-blue-200">
                      <div className="flex items-center justify-center">
                        <div className="text-center">
                          <h3 className="text-lg font-semibold text-gray-900 mb-2">
                            Pronto para Finalizar
                          </h3>
                          <p className="text-gray-600">
                            Clique em "Finalizar e Gerar QR Code" para salvar o produto e gerar o QR Code automaticamente
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </TabsContent>
            </Tabs>

            {/* Botões de ação - apenas na parte inferior */}
            <CardContent>
              <div className="flex justify-end space-x-3 pt-6 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/products')}
                >
                  {t('cancel')}
                </Button>
                <Button
                  onClick={handleSubmit}
                  className="bg-gradient-primary hover:opacity-90"
                  disabled={isProcessing}
                >
                  {activeTab === 'review' ? (
                     <>
                       <QrCode className="h-4 w-4 mr-2" />
                       {isProcessing ? 'Processando...' : 'Finalizar e Gerar QR Code'}
                     </>
                   ) : (
                     <>
                       <ArrowRight className="h-4 w-4 mr-2" />
                       Próximo
                     </>
                   )}
                </Button>
              </div>
            </CardContent>
          </Card>
          
          {/* QR Code Modal */}
          <Dialog open={showQRCode} onOpenChange={setShowQRCode}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-center">QR Code Gerado com Sucesso!</DialogTitle>
                <DialogDescription className="text-center">
                  Seu produto foi salvo e o QR Code foi gerado. Você pode baixar o QR Code ou compartilhar o link.
                </DialogDescription>
              </DialogHeader>
              
              <div className="flex flex-col items-center space-y-4 py-4">
                {qrCodeUrl && (
                  <div className="p-4 bg-white rounded-lg border-2 border-gray-200">
                    <QRCodeSVG 
                      value={qrCodeUrl} 
                      size={200}
                      level="M"
                      includeMargin={true}
                    />
                  </div>
                )}
                
                <div className="text-center space-y-2">
                  <p className="text-sm text-gray-600">
                    Link do produto:
                  </p>
                  <p className="text-xs text-blue-600 break-all bg-blue-50 p-2 rounded">
                    {qrCodeUrl}
                  </p>
                </div>
              </div>

              <DialogFooter className="flex flex-col sm:flex-row gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={downloadQRCode}
                  className="flex items-center gap-2"
                >
                  <QrCode className="h-4 w-4" />
                  Baixar QR Code
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    setShowQRCode(false);
                    navigate('/products');
                  }}
                  className="flex items-center gap-2"
                >
                  <ArrowRight className="h-4 w-4" />
                  Ir para Produtos
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </motion.div>
      </div>
    </AppLayout>
  );
}