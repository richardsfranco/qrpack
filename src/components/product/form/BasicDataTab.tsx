import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MultiLanguageInput } from '@/components/product/MultiLanguageInput';
import { ImageUpload } from '@/components/product/ImageUpload';
import { Product, LocalizedText } from '@/types/product';

interface BasicDataTabProps {
  formData: Partial<Product>;
  setFormData: (data: Partial<Product>) => void;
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
            label={`${t('productForm:productName')} *`}
            value={formData.name || { pt: '', en: '', es: '' }}
            onChange={(value) => handleInputChange('name', value)}
            required
            error={getFieldError?.('name.pt') || getFieldError?.('name.en') || getFieldError?.('name.es')}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="category">{t('productForm:category')} <span className="text-destructive">*</span></Label>
            <Select
              value={formData.category}
              onValueChange={(value) => value === 'new' ? setShowCategoryDialog(true) : handleInputChange('category', value)}
            >
              <SelectTrigger className={getFieldError?.('category') ? 'border-red-500' : ''}>
                <SelectValue placeholder={t('productForm:selectCategory')} />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                <SelectItem value="new">{t('productForm:addNewCategory')}</SelectItem>
              </SelectContent>
            </Select>
            {getFieldError?.('category') && (
              <p className="text-sm text-red-500 mt-1">{getFieldError('category')}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="productImage">{t('productForm:productImage')}</Label>
            <ImageUpload
              value={formData.productImage}
              onChange={(value) => handleInputChange('productImage', value)}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}