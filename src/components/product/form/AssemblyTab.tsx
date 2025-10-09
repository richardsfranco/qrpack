import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { MultiLanguageInput } from '@/components/product/MultiLanguageInput';
import { ImageUpload } from '@/components/product/ImageUpload';
import { Product as LocalProduct, AssemblyStep } from '@/types/product';
import { Plus, Trash2 } from 'lucide-react';

interface AssemblyTabProps {
  formData: Partial<LocalProduct>;
  setFormData: (data: Partial<LocalProduct>) => void;
  errors?: Record<string, string>;
  validateField?: (fieldName: string, value: unknown) => boolean;
  getFieldError?: (fieldName: string) => string | undefined;
}

export function AssemblyTab({ 
  formData, 
  setFormData,
  errors,
  validateField,
  getFieldError 
}: AssemblyTabProps) {
  const { t } = useTranslation('productForm');

  const addAssemblyStep = () => {
    const newStep: AssemblyStep = {
      id: Date.now().toString(),
      text: { pt: '', en: '', es: '' },
      image: undefined
    };
    setFormData({
      ...formData,
      assemblySteps: [...(formData.assemblySteps || []), newStep],
    });
  };

  const removeAssemblyStep = (id: string) => {
    setFormData({
      ...formData,
      assemblySteps: formData.assemblySteps?.filter(step => step.id !== id),
    });
  };

  const updateStepImage = (stepId: string, image: string | undefined) => {
    setFormData({
      ...formData,
      assemblySteps: formData.assemblySteps?.map(step =>
        step.id === stepId ? { ...step, image } : step
      ),
    });
  };

  const updateAssemblyStep = (id: string, value: any) => {
    const updatedSteps = formData.assemblySteps?.map(step =>
      step.id === id ? { ...step, text: value } : step
    );
    
    setFormData({
      ...formData,
      assemblySteps: updatedSteps,
    });
    
    // Validar campo se a função estiver disponível
    if (validateField) {
      validateField('assemblySteps', updatedSteps);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('productForm:assemblyInstructions')}</CardTitle>
        <CardDescription>{t('productForm:addStepByStep')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {formData.assemblySteps?.map((step, index) => (
          <Card key={step.id} className="bg-gradient-card border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold text-foreground">
                  {t('productForm:step')} {index + 1}
                </CardTitle>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => removeAssemblyStep(step.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <MultiLanguageInput
                label={t('productForm:stepDescription')}
                value={step.text}
                onChange={(value) => updateAssemblyStep(step.id, value)}
                required
                isTextarea
                rows={3}
                error={getFieldError?.(`assemblySteps.${index}.text.pt`) || getFieldError?.(`assemblySteps.${index}.text.en`) || getFieldError?.(`assemblySteps.${index}.text.es`)}
              />
              <ImageUpload
                label={t('productForm:stepImage')}
                value={step.image}
                onChange={(image) => updateStepImage(step.id, image)}
              />
            </CardContent>
          </Card>
        ))}
        <Button type="button" onClick={addAssemblyStep} variant="outline">
          <Plus className="mr-2 h-4 w-4" />
          {t('productForm:addStep')}
        </Button>
      </CardContent>
    </Card>
  );
}