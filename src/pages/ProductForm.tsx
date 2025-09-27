import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Plus, Trash2, Save, QrCode } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { MultiLanguageInput } from '@/components/product/MultiLanguageInput';
import { MultiLanguageImageUpload } from '@/components/product/MultiLanguageImageUpload';
import { ImageUpload } from '@/components/product/ImageUpload';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Product, AssemblyStep, LocalizedText } from '@/types/product';
import { QRCodeSVG } from 'qrcode.react';

export default function ProductForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const emptyLocalizedText: LocalizedText = { pt: '', en: '', es: '' };
  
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
    netWeight: emptyLocalizedText,
    nutritionalInfo: emptyLocalizedText,
    ingredients: emptyLocalizedText,
    allergens: emptyLocalizedText,
    warningText: emptyLocalizedText,
    assemblySteps: [],
    manufacturerName: emptyLocalizedText,
    manufacturerAddress: emptyLocalizedText,
    manufacturerWebsite: emptyLocalizedText,
    recipe: {
      title: emptyLocalizedText,
      ingredients: emptyLocalizedText,
      instructions: emptyLocalizedText,
    }
  });
  
  const [showQRCode, setShowQRCode] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  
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
  
  const generateQRCode = () => {
    const productId = Date.now().toString();
    const url = `${window.location.origin}/product/${productId}`;
    setQrCodeUrl(url);
    setShowQRCode(true);
  };
  
  const downloadQRCode = () => {
    const svg = document.getElementById('qr-code') as any;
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
      downloadLink.download = `qrcode-${Date.now()}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };
  
  const handleAddCategory = () => {
    if (newCategory.trim() && !categories.includes(newCategory.trim())) {
      setCategories([...categories, newCategory.trim()]);
      setFormData({ ...formData, category: newCategory.trim() });
      setNewCategory('');
      setShowCategoryDialog(false);
      toast({
        title: t('categoryAdded'),
        description: `Categoria "${newCategory}" adicionada com sucesso!`,
      });
    }
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: t('productSaved'),
      description: "Produto cadastrado com sucesso!",
    });
    navigate('/products');
  };
  
  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold">{t('newProduct')}</h1>
            <Button
              type="button"
              onClick={generateQRCode}
              className="bg-gradient-primary hover:opacity-90"
            >
              <QrCode className="h-4 w-4 mr-2" />
              {t('generateQR')}
            </Button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Product Data */}
            <Card className="p-6 bg-gradient-card">
              <h2 className="text-xl font-semibold mb-4">{t('productData')}</h2>
              <div className="space-y-4">
                <MultiLanguageInput
                  label={t('productName')}
                  value={formData.name!}
                  onChange={(value) => setFormData({ ...formData, name: value })}
                  required
                />
                
                <div className="space-y-2">
                  <Label>{t('productCategory')}</Label>
                  <div className="flex gap-2">
                    <Select
                      value={formData.category}
                      onValueChange={(value) => setFormData({ ...formData, category: value })}
                      required
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder={t('selectCategory')} />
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
                          <DialogTitle>{t('addNewCategory')}</DialogTitle>
                          <DialogDescription>
                            {t('addNewCategoryDescription')}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label htmlFor="new-category">
                              {t('categoryName')}
                            </Label>
                            <Input
                              id="new-category"
                              value={newCategory}
                              onChange={(e) => setNewCategory(e.target.value)}
                              placeholder={t('enterCategoryName')}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddCategory();
                                }
                              }}
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button type="button" variant="outline" onClick={() => setShowCategoryDialog(false)}>
                            {t('cancel')}
                          </Button>
                          <Button type="button" onClick={handleAddCategory}>
                            {t('save')}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
                
                <ImageUpload
                  label={t('productImage')}
                  value={formData.productImage}
                  onChange={(value) => setFormData({ ...formData, productImage: value })}
                />
              </div>
            </Card>
            
            {/* Legal Information */}
            <Card className="p-6 bg-gradient-card">
              <h2 className="text-xl font-semibold mb-4">{t('legalInfo')}</h2>
              <div className="space-y-4">
                <MultiLanguageInput
                  label={t('netWeight')}
                  value={formData.netWeight!}
                  onChange={(value) => setFormData({ ...formData, netWeight: value })}
                  required
                />
                
                <MultiLanguageImageUpload
                  label={t('nutritionalInfo')}
                  value={formData.nutritionalInfo!}
                  onChange={(value) => setFormData({ ...formData, nutritionalInfo: value })}
                />
                
                <MultiLanguageInput
                  label={t('ingredients')}
                  value={formData.ingredients!}
                  onChange={(value) => setFormData({ ...formData, ingredients: value })}
                  type="textarea"
                  required
                />
                
                <MultiLanguageInput
                  label={t('allergens')}
                  value={formData.allergens!}
                  onChange={(value) => setFormData({ ...formData, allergens: value })}
                />
                
                <MultiLanguageInput
                  label={t('warningText')}
                  value={formData.warningText!}
                  onChange={(value) => setFormData({ ...formData, warningText: value })}
                  type="textarea"
                />
                
                <ImageUpload
                  label={t('warningImage')}
                  value={formData.warningImage}
                  onChange={(value) => setFormData({ ...formData, warningImage: value })}
                />
              </div>
            </Card>
            
            {/* Recipe (Optional) */}
            <Card className="p-6 bg-gradient-card">
              <h2 className="text-xl font-semibold mb-4">{t('relatedRecipe')} (Opcional)</h2>
              <div className="space-y-4">
                <MultiLanguageInput
                  label={t('recipeTitle')}
                  value={formData.recipe!.title}
                  onChange={(value) => setFormData({
                    ...formData,
                    recipe: { ...formData.recipe!, title: value }
                  })}
                />
                
                <MultiLanguageInput
                  label={t('recipeIngredients')}
                  value={formData.recipe!.ingredients}
                  onChange={(value) => setFormData({
                    ...formData,
                    recipe: { ...formData.recipe!, ingredients: value }
                  })}
                  type="textarea"
                />
                
                <MultiLanguageInput
                  label={t('recipeInstructions')}
                  value={formData.recipe!.instructions}
                  onChange={(value) => setFormData({
                    ...formData,
                    recipe: { ...formData.recipe!, instructions: value }
                  })}
                  type="textarea"
                />
                
                <ImageUpload
                  label={t('recipeImage')}
                  value={formData.recipe?.image}
                  onChange={(value) => setFormData({
                    ...formData,
                    recipe: { ...formData.recipe!, image: value }
                  })}
                />
              </div>
            </Card>
            
            {/* Assembly Steps */}
            <Card className="p-6 bg-gradient-card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">{t('assemblySteps')}</h2>
                <Button
                  type="button"
                  onClick={addAssemblyStep}
                  variant="outline"
                  size="sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {t('addStep')}
                </Button>
              </div>
              
              <div className="space-y-4">
                {formData.assemblySteps?.map((step, index) => (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-4 border rounded-lg bg-card space-y-3"
                  >
                    <div className="flex justify-between items-center">
                      <h3 className="font-medium">{t('step')} {index + 1}</h3>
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
                      label={t('stepText')}
                      value={step.text}
                      onChange={(value) => updateAssemblyStep(step.id, 'text', value)}
                      type="textarea"
                      required
                    />
                    
                    <ImageUpload
                      label={t('stepImage')}
                      value={step.image}
                      onChange={(value) => updateAssemblyStep(step.id, 'image', value)}
                    />
                  </motion.div>
                ))}
                
                {formData.assemblySteps?.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhuma etapa adicionada. Clique em "Adicionar Etapa" para começar.
                  </p>
                )}
              </div>
            </Card>
            
            {/* Manufacturer Information */}
            <Card className="p-6 bg-gradient-card">
              <h2 className="text-xl font-semibold mb-4">{t('manufacturerInfo')}</h2>
              <div className="space-y-4">
                <MultiLanguageInput
                  label={t('manufacturerName')}
                  value={formData.manufacturerName!}
                  onChange={(value) => setFormData({ ...formData, manufacturerName: value })}
                  required
                />
                
                <MultiLanguageInput
                  label={t('address')}
                  value={formData.manufacturerAddress!}
                  onChange={(value) => setFormData({ ...formData, manufacturerAddress: value })}
                  type="textarea"
                  required
                />
                
                <MultiLanguageInput
                  label={t('website')}
                  value={formData.manufacturerWebsite!}
                  onChange={(value) => setFormData({ ...formData, manufacturerWebsite: value })}
                />
              </div>
            </Card>
            
            {/* Actions */}
            <div className="flex justify-end space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/products')}
              >
                {t('cancel')}
              </Button>
              <Button
                type="submit"
                className="bg-gradient-primary hover:opacity-90"
              >
                <Save className="h-4 w-4 mr-2" />
                {t('save')}
              </Button>
            </div>
          </form>
          
          {/* QR Code Modal */}
          {showQRCode && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
              onClick={() => setShowQRCode(false)}
            >
              <Card
                className="p-6 max-w-sm w-full"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="text-lg font-semibold mb-4 text-center">QR Code Gerado</h3>
                <div className="flex justify-center mb-4">
                  <QRCodeSVG
                    id="qr-code"
                    value={qrCodeUrl}
                    size={200}
                    level="H"
                    includeMargin
                  />
                </div>
                <p className="text-sm text-muted-foreground text-center mb-4">
                  {qrCodeUrl}
                </p>
                <div className="flex space-x-3">
                  <Button
                    onClick={downloadQRCode}
                    className="flex-1 bg-gradient-primary hover:opacity-90"
                  >
                    {t('downloadQR')}
                  </Button>
                  <Button
                    onClick={() => setShowQRCode(false)}
                    variant="outline"
                    className="flex-1"
                  >
                    Fechar
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}
        </motion.div>
      </div>
    </AppLayout>
  );
}