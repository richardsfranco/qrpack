import { useParams } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { useTranslation } from 'react-i18next';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation(['productDetail', 'common']);

  // TODO: Fetch product data based on id

  return (
    <AppLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-foreground">{t('productDetail:title')}</h1>
        <p>{t('productDetail:description', { id })}</p>
        {/* Product details will be displayed here */}
      </div>
    </AppLayout>
  );
}