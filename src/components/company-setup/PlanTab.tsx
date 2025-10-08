import { CheckCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface PlanTabProps {
  formData: any;
  handleInputChange: (field: string, value: string) => void;
  AVAILABLE_PLANS: any[];
}

export function PlanTab({ formData, handleInputChange, AVAILABLE_PLANS }: PlanTabProps) {
  const { t } = useTranslation(['companySetup']);
  const selectedPlan = AVAILABLE_PLANS?.find(plan => plan.value === formData.plan);

  return (
    <>
      <CardHeader>
        <CardTitle>{t('companySetup:currentPlan')}</CardTitle>
        <CardDescription>{t('companySetup:currentPlanDescription')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Select
            value={formData.plan}
            onValueChange={(value) => handleInputChange('plan', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder={t('companySetup:selectPlan')} />
            </SelectTrigger>
            <SelectContent>
              {AVAILABLE_PLANS?.map((plan) => (
                <SelectItem key={plan.value} value={plan.value}>
                  {t(plan.label)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {selectedPlan && selectedPlan.features && (
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>{t(selectedPlan.label)}</CardTitle>
            </CardHeader>
            <CardContent>
              <h3 className="font-semibold mb-2">{t('companySetup:planFeatures')}:</h3>
              <ul className="space-y-2">
                {selectedPlan.features.map((feature: string, index: number) => (
                  <li key={index} className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    <span>{t(feature)}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </CardContent>
    </>
  );
}