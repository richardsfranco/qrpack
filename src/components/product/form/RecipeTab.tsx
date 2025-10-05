import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { MultiLanguageInput } from '@/components/product/MultiLanguageInput';
import { Product } from '@/types/product';

interface RecipeTabProps {
  formData: Partial<Product>;
  setFormData: (data: Partial<Product>) => void;
}

export function RecipeTab({ formData, setFormData }: RecipeTabProps) {
  const { t } = useTranslation('productForm');

  const handleRecipeChange = (field: 'title' | 'ingredients' | 'instructions', value: any) => {
    setFormData({
      ...formData,
      recipe: {
        ...formData.recipe,
        [field]: value,
      },
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('productForm:recipe')}</CardTitle>
        <CardDescription>{t('productForm:addARecipeSuggestion')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label>{t('productForm:recipeTitle')}</Label>
          <MultiLanguageInput
            value={formData.recipe?.title}
            onChange={(value) => handleRecipeChange('title', value)}
          />
        </div>
        <div className="space-y-2">
          <Label>{t('productForm:recipeIngredients')}</Label>
          <MultiLanguageInput
            value={formData.recipe?.ingredients}
            onChange={(value) => handleRecipeChange('ingredients', value)}
            isTextarea
          />
        </div>
        <div className="space-y-2">
          <Label>{t('productForm:recipeInstructions')}</Label>
          <MultiLanguageInput
            value={formData.recipe?.instructions}
            onChange={(value) => handleRecipeChange('instructions', value)}
            isTextarea
          />
        </div>
      </CardContent>
    </Card>
  );
}