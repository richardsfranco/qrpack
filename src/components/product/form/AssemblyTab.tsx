import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { MultiLanguageInput } from '@/components/product/MultiLanguageInput';
import { Product, AssemblyStep } from '@/types/product';
import { Plus, Trash2 } from 'lucide-react';

interface AssemblyTabProps {
  formData: Partial<Product>;
  setFormData: (data: Partial<Product>) => void;
}

export function AssemblyTab({ formData, setFormData }: AssemblyTabProps) {
  const { t } = useTranslation('productForm');

  const addAssemblyStep = () => {
    const newStep: AssemblyStep = {
      id: Date.now().toString(),
      text: { pt: '', en: '', es: '' },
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

  const updateAssemblyStep = (id: string, value: any) => {
    setFormData({
      ...formData,
      assemblySteps: formData.assemblySteps?.map(step =>
        step.id === id ? { ...step, text: value } : step
      ),
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('productForm:assemblyInstructions')}</CardTitle>
        <CardDescription>{t('productForm:addStepByStep')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {formData.assemblySteps?.map((step, index) => (
          <div key={step.id} className="p-4 border rounded-lg space-y-4 relative">
            <Label>{t('productForm:step')} {index + 1}</Label>
            <MultiLanguageInput
              value={step.text}
              onChange={(value) => updateAssemblyStep(step.id, value)}
              isTextarea
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2"
              onClick={() => removeAssemblyStep(step.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <Button onClick={addAssemblyStep} variant="outline">
          <Plus className="mr-2 h-4 w-4" />
          {t('productForm:addStep')}
        </Button>
      </CardContent>
    </Card>
  );
}