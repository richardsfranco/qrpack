import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

interface UseI18nLazyLoadingOptions {
  namespaces?: string[]
  preloadLanguages?: string[]
}

interface UseI18nLazyLoadingReturn {
  isLoading: boolean
  error: Error | null
  loadNamespace: (namespace: string, language?: string) => Promise<void>
  preloadLanguage: (language: string) => Promise<void>
}

/**
 * Hook para gerenciar o lazy loading de traduções
 * Permite carregar namespaces e idiomas sob demanda
 */
export const useI18nLazyLoading = (
  options: UseI18nLazyLoadingOptions = {}
): UseI18nLazyLoadingReturn => {
  const { i18n } = useTranslation()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const { namespaces = [], preloadLanguages = [] } = options

  // Carrega um namespace específico
  const loadNamespace = async (namespace: string, language?: string): Promise<void> => {
    try {
      setIsLoading(true)
      setError(null)
      
      const lng = language || i18n.language
      
      // Verifica se o namespace já está carregado
      if (i18n.hasResourceBundle(lng, namespace)) {
        return
      }
      
      await i18n.loadNamespaces(namespace)
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to load namespace')
      setError(error)
      console.error(`Failed to load namespace ${namespace}:`, error)
    } finally {
      setIsLoading(false)
    }
  }

  // Pré-carrega um idioma completo
  const preloadLanguage = async (language: string): Promise<void> => {
    try {
      setIsLoading(true)
      setError(null)
      
      // Carrega todos os namespaces para o idioma especificado
      const defaultNs = i18n.options.ns || []
      const nsArray = Array.isArray(defaultNs) ? defaultNs : [defaultNs]
      const namespacesToLoad = namespaces.length > 0 ? namespaces : nsArray
      
      await Promise.all(
        namespacesToLoad.map(async (ns) => {
          if (!i18n.hasResourceBundle(language, ns)) {
            await i18n.loadLanguages(language)
          }
        })
      )
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to preload language')
      setError(error)
      console.error(`Failed to preload language ${language}:`, error)
    } finally {
      setIsLoading(false)
    }
  }

  // Pré-carrega idiomas especificados na inicialização
  useEffect(() => {
    if (preloadLanguages.length > 0) {
      Promise.all(
        preloadLanguages.map(lang => preloadLanguage(lang))
      ).catch(err => {
        console.error('Failed to preload languages:', err)
      })
    }
  }, [preloadLanguages])

  return {
    isLoading,
    error,
    loadNamespace,
    preloadLanguage,
  }
}

export default useI18nLazyLoading