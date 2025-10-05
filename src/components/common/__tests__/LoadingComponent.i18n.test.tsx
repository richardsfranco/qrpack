import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithI18n, testInMultipleLanguages } from '../../../test/i18n-test-utils'
import { LoadingComponent } from '../LoadingComponent'

describe('LoadingComponent - Internacionalização', () => {
  it('deve renderizar texto de carregamento em português', () => {
    renderWithI18n(<LoadingComponent />, { language: 'pt' })
    
    expect(screen.getByText('Carregando...')).toBeInTheDocument()
  })

  it('deve renderizar texto de carregamento em inglês', () => {
    renderWithI18n(<LoadingComponent />, { language: 'en' })
    
    expect(screen.getByText('Loading...')).toBeInTheDocument()
  })

  it('deve renderizar texto de carregamento em espanhol', () => {
    renderWithI18n(<LoadingComponent />, { language: 'es' })
    
    expect(screen.getByText('Cargando...')).toBeInTheDocument()
  })

  it('deve renderizar corretamente em todos os idiomas suportados', () => {
    testInMultipleLanguages(
      'deve renderizar o texto de carregamento em diferentes idiomas',
      (language) => {
        const expectedTexts = {
          pt: 'Carregando...',
          en: 'Loading...',
          es: 'Cargando...'
        }
        
        const { unmount } = renderWithI18n(<LoadingComponent />, { language })
        
        expect(screen.getByText(expectedTexts[language as keyof typeof expectedTexts])).toBeInTheDocument()
        
        unmount()
      }
    )
  })

  it('deve manter a estrutura visual independente do idioma', () => {
    const languages = ['pt', 'en', 'es']
    
    languages.forEach(language => {
      const { unmount } = renderWithI18n(<LoadingComponent />, { language })
      
      // Verifica se o container principal está presente
      const container = document.querySelector('.fixed.inset-0')
      expect(container).toBeInTheDocument()
      
      // Verifica se tem as classes CSS corretas
      expect(container).toHaveClass('fixed', 'inset-0', 'z-50', 'flex', 'items-center', 'justify-center')
      
      unmount()
    })
  })

  it('deve ter acessibilidade adequada em todos os idiomas', () => {
    const languages = ['pt', 'en', 'es']
    
    languages.forEach(language => {
      const { unmount } = renderWithI18n(<LoadingComponent />, { language })
      
      // Verifica se o ícone de loading está presente
      const loadingIcon = document.querySelector('.animate-spin')
      expect(loadingIcon).toBeInTheDocument()
      
      unmount()
    })
  })
})