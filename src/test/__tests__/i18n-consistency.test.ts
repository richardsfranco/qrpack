import { describe, it, expect } from 'vitest'
import { checkTranslationKeys, testTranslations } from '../i18n-test-utils'

describe('Consistência das Traduções', () => {
  const supportedLanguages = ['pt', 'en', 'es']
  
  it('deve ter todas as chaves de tradução em todos os idiomas', () => {
    const namespaces = Object.keys(testTranslations.pt)
    
    namespaces.forEach(namespace => {
      supportedLanguages.forEach(language => {
        const translations = testTranslations[language as keyof typeof testTranslations]
        expect(translations[namespace as keyof typeof translations]).toBeDefined()
      })
    })
  })

  it('deve ter as mesmas chaves em common para todos os idiomas', () => {
    const commonKeys = Object.keys(testTranslations.pt.common)
    const missingKeys = checkTranslationKeys('common', commonKeys)
    
    expect(Object.keys(missingKeys)).toHaveLength(0)
  })

  it('deve ter as mesmas chaves em productForm para todos os idiomas', () => {
    const productFormKeys = Object.keys(testTranslations.pt.productForm)
    const missingKeys = checkTranslationKeys('productForm', productFormKeys)
    
    expect(Object.keys(missingKeys)).toHaveLength(0)
  })

  it('deve ter as mesmas chaves em login para todos os idiomas', () => {
    const loginKeys = Object.keys(testTranslations.pt.login)
    const missingKeys = checkTranslationKeys('login', loginKeys)
    
    expect(Object.keys(missingKeys)).toHaveLength(0)
  })

  it('deve ter traduções não vazias para todas as chaves', () => {
    supportedLanguages.forEach(language => {
      const translations = testTranslations[language as keyof typeof testTranslations]
      
      Object.entries(translations).forEach(([namespace, namespaceTranslations]) => {
        Object.entries(namespaceTranslations).forEach(([key, value]) => {
          expect(value).toBeTruthy()
          expect(typeof value).toBe('string')
          expect(value.trim()).not.toBe('')
        })
      })
    })
  })

  it('deve ter traduções únicas para cada idioma', () => {
    const namespaces = Object.keys(testTranslations.pt)
    
    namespaces.forEach(namespace => {
      const keys = Object.keys(testTranslations.pt[namespace as keyof typeof testTranslations.pt])
      
      keys.forEach(key => {
        const translations = supportedLanguages.map(lang => {
          const langTranslations = testTranslations[lang as keyof typeof testTranslations]
          const namespaceTranslations = langTranslations[namespace as keyof typeof langTranslations]
          return (namespaceTranslations as any)[key]
        })
        
        // Verifica se nem todas as traduções são iguais (exceto para casos especiais como "Email")
        if (!['email', 'Email'].includes(key)) {
          const uniqueTranslations = new Set(translations)
          expect(uniqueTranslations.size).toBeGreaterThan(1)
        }
      })
    })
  })

  it('deve ter estrutura consistente entre idiomas', () => {
    const ptStructure = JSON.stringify(Object.keys(testTranslations.pt).sort())
    
    supportedLanguages.slice(1).forEach(language => {
      const langStructure = JSON.stringify(Object.keys(testTranslations[language as keyof typeof testTranslations]).sort())
      expect(langStructure).toBe(ptStructure)
    })
  })

  it('deve ter chaves específicas para upload de imagens', () => {
    const requiredUploadKeys = ['clickToUpload', 'fileFormats', 'upload', 'loading']
    
    supportedLanguages.forEach(language => {
      const commonTranslations = testTranslations[language as keyof typeof testTranslations].common
      
      requiredUploadKeys.forEach(key => {
        expect(commonTranslations[key as keyof typeof commonTranslations]).toBeDefined()
        expect(commonTranslations[key as keyof typeof commonTranslations]).toBeTruthy()
      })
    })
  })
})