import { motion } from 'framer-motion';
import { Loader } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function LoadingComponent() {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col items-center space-y-4"
      >
        <div className="relative">
          <Loader className="h-16 w-16 animate-spin text-primary" />
        </div>
        <p className="text-lg font-semibold text-foreground">{t('common:loading')}</p>
      </motion.div>
    </div>
  );
}