import React from 'react'
import { LoadingComponent } from './LoadingComponent'

/**
 * Componente de fallback para o Suspense do i18n
 * Exibido enquanto as traduções estão sendo carregadas
 */
export const I18nLoadingFallback: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <LoadingComponent />
        <p className="text-sm text-muted-foreground">
          Loading translations...
        </p>
      </div>
    </div>
  )
}

export default I18nLoadingFallback