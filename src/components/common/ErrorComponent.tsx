import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ChevronRight,
  RefreshCw,
  Wifi,
  Server,
  Database,
  XCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const errorIcons = {
  not_found: <XCircle className="h-12 w-12 text-destructive" />,
  network: <Wifi className="h-12 w-12 text-destructive" />,
  server: <Server className="h-12 w-12 text-destructive" />,
  data_corruption: <Database className="h-12 w-12 text-destructive" />,
  unknown: <AlertTriangle className="h-12 w-12 text-destructive" />,
};

interface ErrorComponentProps {
  error: {
    type: 'not_found' | 'network' | 'server' | 'data_corruption' | 'unknown';
    message: string;
    details?: string;
    suggestions: string[];
  };
  onRetry: () => void;
}

export function ErrorComponent({ error, onRetry }: ErrorComponentProps) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg bg-card p-8 rounded-2xl shadow-2xl border border-border"
      >
        <div className="text-center mb-6">
          <div className="mb-4 inline-block">
            {errorIcons[error.type] || errorIcons.unknown}
          </div>
          <h1 className="text-2xl font-bold text-destructive">{error.message}</h1>
          {error.details && (
            <p className="text-muted-foreground mt-2">{error.details}</p>
          )}
        </div>

        {error.suggestions.length > 0 && (
          <div className="mb-6">
            <h2 className="font-semibold text-foreground mb-3">Sugestões:</h2>
            <ul className="space-y-2">
              {error.suggestions.map((suggestion, index) => (
                <li key={`suggestion-${index}`} className="flex items-start">
                  <ChevronRight className="h-5 w-5 text-primary mt-0.5 mr-2 flex-shrink-0" />
                  <span className="text-muted-foreground">{suggestion}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <Button onClick={onRetry} className="w-full gap-2">
          <RefreshCw className="h-4 w-4" />
          Tentar Novamente
        </Button>
      </motion.div>
    </div>
  );
}