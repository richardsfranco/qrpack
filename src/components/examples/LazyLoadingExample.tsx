import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useI18nLazy } from '../../providers/I18nLazyProvider'
import { Button } from '../ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Badge } from '../ui/badge'
import { LoadingComponent } from '../common/LoadingComponent'

/**
 * Componente de exemplo que demonstra o uso do lazy loading de traduções
 */
export const LazyLoadingExample: React.FC = () => {
  const { t, i18n } = useTranslation()
  const { loadNamespace, preloadLanguage, isLoading, error } = useI18nLazy()
  const [loadedNamespaces, setLoadedNamespaces] = useState<string[]>([])
  const [preloadedLanguages, setPreloadedLanguages] = useState<string[]>(['en'])

  const availableNamespaces = ['productForm', 'login', 'register', 'companySetup', 'productList', 'dashboard']
  const availableLanguages = ['en', 'es', 'pt']

  const handleLoadNamespace = async (namespace: string) => {
    try {
      await loadNamespace(namespace)
      if (!loadedNamespaces.includes(namespace)) {
        setLoadedNamespaces(prev => [...prev, namespace])
      }
    } catch (err) {
      console.error('Failed to load namespace:', err)
    }
  }

  const handlePreloadLanguage = async (language: string) => {
    try {
      await preloadLanguage(language)
      if (!preloadedLanguages.includes(language)) {
        setPreloadedLanguages(prev => [...prev, language])
      }
    } catch (err) {
      console.error('Failed to preload language:', err)
    }
  }

  const changeLanguage = (language: string) => {
    i18n.changeLanguage(language)
  }

  return (
    <div className="space-y-6 p-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('common:packagingManagementSystem')}</CardTitle>
          <CardDescription>
            Demonstração do lazy loading de traduções
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Status de carregamento */}
          {isLoading && (
            <div className="flex items-center space-x-2">
              <LoadingComponent />
              <span className="text-sm text-muted-foreground">
                Carregando traduções...
              </span>
            </div>
          )}

          {/* Erro */}
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive">
                Erro ao carregar traduções: {error.message}
              </p>
            </div>
          )}

          {/* Idioma atual */}
          <div>
            <p className="text-sm font-medium mb-2">Idioma atual: {i18n.language}</p>
            <div className="flex space-x-2">
              {availableLanguages.map(lang => (
                <Button
                  key={lang}
                  variant={i18n.language === lang ? "default" : "outline"}
                  size="sm"
                  onClick={() => changeLanguage(lang)}
                >
                  {lang.toUpperCase()}
                </Button>
              ))}
            </div>
          </div>

          {/* Carregar namespaces */}
          <div>
            <p className="text-sm font-medium mb-2">Carregar namespaces:</p>
            <div className="flex flex-wrap gap-2">
              {availableNamespaces.map(namespace => (
                <Button
                  key={namespace}
                  variant="outline"
                  size="sm"
                  onClick={() => handleLoadNamespace(namespace)}
                  disabled={isLoading}
                >
                  {namespace}
                  {loadedNamespaces.includes(namespace) && (
                    <Badge variant="secondary" className="ml-2">
                      ✓
                    </Badge>
                  )}
                </Button>
              ))}
            </div>
          </div>

          {/* Pré-carregar idiomas */}
          <div>
            <p className="text-sm font-medium mb-2">Pré-carregar idiomas:</p>
            <div className="flex space-x-2">
              {availableLanguages.map(lang => (
                <Button
                  key={lang}
                  variant="outline"
                  size="sm"
                  onClick={() => handlePreloadLanguage(lang)}
                  disabled={isLoading}
                >
                  {lang.toUpperCase()}
                  {preloadedLanguages.includes(lang) && (
                    <Badge variant="secondary" className="ml-2">
                      ✓
                    </Badge>
                  )}
                </Button>
              ))}
            </div>
          </div>

          {/* Exemplo de traduções */}
          <div>
            <p className="text-sm font-medium mb-2">Exemplos de traduções:</p>
            <div className="space-y-2 text-sm">
              <p><strong>Common:</strong> {t('common:save')} | {t('common:cancel')} | {t('common:delete')}</p>
              {loadedNamespaces.includes('productForm') && (
                <p><strong>Product Form:</strong> {t('productForm:productName')} | {t('productForm:description')}</p>
              )}
              {loadedNamespaces.includes('login') && (
                <p><strong>Login:</strong> {t('login:signIn')} | {t('login:email')} | {t('login:password')}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default LazyLoadingExample