import React, { createContext, useContext, ReactNode, Suspense } from 'react'
import { I18nextProvider } from 'react-i18next'
import i18n from '../i18n/lazy-config'
import { I18nLoadingFallback } from '../components/common/I18nLoadingFallback'
import { useI18nLazyLoading } from '../hooks/useI18nLazyLoading'

interface I18nLazyContextType {
  loadNamespace: (namespace: string, language?: string) => Promise<void>
  preloadLanguage: (language: string) => Promise<void>
  isLoading: boolean
  error: Error | null
}

const I18nLazyContext = createContext<I18nLazyContextType | undefined>(undefined)

interface I18nLazyProviderProps {
  children: ReactNode
  fallback?: ReactNode
}

/**
 * Provider interno que fornece as funcionalidades de lazy loading
 */
const I18nLazyProviderInner: React.FC<{ children: ReactNode }> = ({ children }) => {
  const lazyLoading = useI18nLazyLoading({
    namespaces: ['common', 'productForm', 'login', 'register', 'companySetup', 'productList', 'dashboard', 'admin'],
    preloadLanguages: ['en'], // Pré-carrega apenas o inglês
  })

  return (
    <I18nLazyContext.Provider value={lazyLoading}>
      {children}
    </I18nLazyContext.Provider>
  )
}

/**
 * Provider principal que combina I18nextProvider com lazy loading
 */
export const I18nLazyProvider: React.FC<I18nLazyProviderProps> = ({ 
  children, 
  fallback = <I18nLoadingFallback /> 
}) => {
  return (
    <I18nextProvider i18n={i18n}>
      <Suspense fallback={fallback}>
        <I18nLazyProviderInner>
          {children}
        </I18nLazyProviderInner>
      </Suspense>
    </I18nextProvider>
  )
}

/**
 * Hook para usar o contexto de lazy loading
 */
export const useI18nLazy = (): I18nLazyContextType => {
  const context = useContext(I18nLazyContext)
  if (context === undefined) {
    throw new Error('useI18nLazy must be used within an I18nLazyProvider')
  }
  return context
}

export default I18nLazyProvider