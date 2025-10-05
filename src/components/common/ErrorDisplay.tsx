import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  AlertTriangle,
  Wifi,
  Server,
  Database,
  XCircle,
  RefreshCw
} from 'lucide-react';

interface ErrorDisplayProps {
  error: {
    type: 'not_found' | 'network' | 'server' | 'data_corruption' | 'unknown';
    message: string;
    details?: string;
    suggestions: string[];
  };
  onRetry: () => void;
}

const errorIcons = {
  not_found: <AlertTriangle className="h-12 w-12 text-destructive" />,
  network: <Wifi className="h-12 w-12 text-destructive" />,
  server: <Server className="h-12 w-12 text-destructive" />,
  data_corruption: <Database className="h-12 w-12 text-destructive" />,
  unknown: <XCircle className="h-12 w-12 text-destructive" />,
};

export function ErrorDisplay({ error, onRetry }: ErrorDisplayProps) {
  const { t } = useTranslation('common');

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 text-center shadow-lg">
        <div className="flex justify-center mb-4">
          {errorIcons[error.type] || errorIcons.unknown}
        </div>
        <h3 className="text-lg font-semibold text-destructive">{t('common:error')}</h3>
        <p className="text-sm text-muted-foreground">{t('common:errorOccurred')}</p>
        
        <div className="text-left bg-muted/50 p-4 rounded-lg mb-6">
          <h3 className="font-semibold mb-2">Sugestões:</h3>
          <ul className="list-disc list-inside space-y-1 text-sm">
            {error.suggestions.map((suggestion, index) => (
              <li key={index}>{t(suggestion)}</li>
            ))}
          </ul>
        </div>

        <Button onClick={onRetry}>
          <RefreshCw className="mr-2 h-4 w-4" />
          {t('common:tryAgain')}
        </Button>
      </Card>
    </div>
  );
}