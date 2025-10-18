import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MultiLanguageInput } from '@/components/product/MultiLanguageInput';
import { MultiLanguageTextarea } from '@/components/product/MultiLanguageTextarea';
import { ImageUpload } from '@/components/product/ImageUpload';
import { Product as LocalProduct, LocalizedText } from '@/types/product';

interface BasicDataTabProps {
  formData: Partial<LocalProduct>;
  setFormData: (data: Partial<LocalProduct>) => void;
  categories: string[];
  setShowCategoryDialog: (show: boolean) => void;
  errors?: Record<string, string>;
  validateField?: (fieldName: string, value: unknown) => boolean;
  getFieldError?: (fieldName: string) => string | undefined;
}

export function BasicDataTab({ 
  formData, 
  setFormData, 
  categories, 
  setShowCategoryDialog,
  errors,
  validateField,
  getFieldError 
}: BasicDataTabProps) {
  const { t } = useTranslation(['productForm', 'common']);

  const handleInputChange = (field: keyof Product, value: string | number | LocalizedText) => {
    setFormData({ ...formData, [field]: value });
    
    // Validar campo se a função estiver disponível
    if (validateField) {
      validateField(field, value);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('productForm:basicProductData')}</CardTitle>
        <CardDescription>{t('productForm:essentialProductInfo')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <MultiLanguageInput
            label={t('productForm:productName')}
            value={formData.name || { pt: '', en: '', es: '' }}
            onChange={(value) => handleInputChange('name', value)}
            required
            error={getFieldError?.('name')}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="category">{t('productForm:category')} <span className="text-destructive">*</span></Label>

            {/* Agrupar botão e dropdown com espaço maior entre eles */}
            <div className="space-y-8">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowCategoryDialog(true)}
                className="w-full"
              >
                <Plus className="mr-2 h-4 w-4" />
                {t('productForm:addNewCategory')}
              </Button>
              
              <Select
                value={formData.category}
                onValueChange={(value) => handleInputChange('category', value)}
              >
                <SelectTrigger className={getFieldError?.('category') ? 'border-red-500' : ''}>
                  <SelectValue placeholder={t('productForm:selectCategory')} />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {getFieldError?.('category') && (
              <p className="text-sm text-red-500 mt-1">{getFieldError('category')}</p>
            )}
          </div>

          <div className="space-y-2">
            <ImageUpload
              label={t('productForm:productImage')}
              value={formData.productImage}
              onChange={(value) => handleInputChange('productImage', value)}
            />
          </div>
        </div>

        {/* Novo campo: Sobre o Produto */}
        <div className="space-y-2">
          <MultiLanguageTextarea
            label={t('productForm:productDescriptionLabel')}
            value={formData.description || { pt: '', en: '', es: '' }}
            onChange={(value) => handleInputChange('description', value)}
            maxLength={300}
            rows={3}
            placeholder={t('productForm:productDescriptionPlaceholder')}
            error={getFieldError?.('description')}
          />
        </div>

        {/* Novo campo: Imagem da Descrição */}
        <div className="space-y-2">
          <ImageUpload
            label={t('productForm:productDescriptionImageLabel')}
            value={formData.descriptionImage}
            onChange={(value) => handleInputChange('descriptionImage', value)}
            acceptedFormats={['JPG', 'PNG']}
            maxSize={5}
            recommendedDimensions="800x600"
          />
        </div>
      </CardContent>
    </Card>
  );
}