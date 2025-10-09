import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { MultiLanguageInput } from '@/components/product/MultiLanguageInput';
import { ImageUpload } from '@/components/product/ImageUpload';
import { Product as LocalProduct, LocalizedText } from '@/types/product';

interface RecipeTabProps {
  formData: Partial<LocalProduct>;
  setFormData: (data: Partial<LocalProduct>) => void;
  errors?: Record<string, string>;
  validateField?: (fieldName: string, value: unknown) => boolean;
  getFieldError?: (fieldName: string) => string | undefined;
}

export function RecipeTab({ 
  formData, 
  setFormData,
  errors,
  validateField,
  getFieldError 
}: RecipeTabProps) {
  const { t } = useTranslation('productForm');

  const handleRecipeChange = (field: 'title' | 'ingredients' | 'instructions', value: LocalizedText) => {
    const newRecipe = {
      ...formData.recipe,
      [field]: value,
    };
    
    setFormData({
      ...formData,
      recipe: newRecipe,
    });
    
    // Validar campo se a função estiver disponível
    if (validateField) {
      validateField(`recipe.${field}`, value);
    }
  };

  const handleImageChange = (value: string | undefined) => {
    const newRecipe = {
      ...formData.recipe,
      image: value,
    };
    
    setFormData({
      ...formData,
      recipe: newRecipe,
    });
    
    // Validar campo se a função estiver disponível
    if (validateField) {
      validateField('recipe.image', value);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('productForm:recipe')}</CardTitle>
        <CardDescription>{t('productForm:addARecipeSuggestion')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <MultiLanguageInput
            label={t('productForm:recipeTitle')}
            value={formData.recipe?.title || { pt: '', en: '', es: '' }}
            onChange={(value) => handleRecipeChange('title', value)}
            error={getFieldError?.('recipe.title.pt') || getFieldError?.('recipe.title.en') || getFieldError?.('recipe.title.es')}
          />
        </div>
        <div className="space-y-2">
          <MultiLanguageInput
            label={t('productForm:recipeIngredients')}
            value={formData.recipe?.ingredients || { pt: '', en: '', es: '' }}
            onChange={(value) => handleRecipeChange('ingredients', value)}
            isTextarea
            error={getFieldError?.('recipe.ingredients.pt') || getFieldError?.('recipe.ingredients.en') || getFieldError?.('recipe.ingredients.es')}
          />
        </div>
        <div className="space-y-2">
          <MultiLanguageInput
            label={t('productForm:recipeInstructions')}
            value={formData.recipe?.instructions || { pt: '', en: '', es: '' }}
            onChange={(value) => handleRecipeChange('instructions', value)}
            isTextarea
            error={getFieldError?.('recipe.instructions.pt') || getFieldError?.('recipe.instructions.en') || getFieldError?.('recipe.instructions.es')}
          />
        </div>
        <div className="space-y-2">
          <ImageUpload
            label={t('productForm:recipeImage')}
            value={formData.recipe?.image}
            onChange={handleImageChange}
          />
        </div>
      </CardContent>
    </Card>
  );
}