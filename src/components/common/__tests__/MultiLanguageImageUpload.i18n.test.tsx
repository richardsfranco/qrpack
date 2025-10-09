import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithI18n, testInMultipleLanguages } from '../../../test/i18n-test-utils'
import { MultiLanguageImageUpload } from '../../product/MultiLanguageImageUpload'

describe('MultiLanguageImageUpload - Internacionalização', () => {
  const mockProps = {
    onImagesChange: () => {},
    images: {},
    label: 'Test Label'
  }

  it('deve renderizar botão de upload em português', () => {
    renderWithI18n(
      <MultiLanguageImageUpload 
        label="Test Images" 
        value={{ pt: '', en: '', es: '' }} 
        onChange={() => {}} 
      />, 
      { language: 'pt' }
    )
    
    const uploadTexts = screen.getAllByText('Carregar')
    expect(uploadTexts.length).toBeGreaterThan(0)
  })

  it('deve renderizar botão de upload em inglês', () => {
    renderWithI18n(
      <MultiLanguageImageUpload 
        label="Test Images" 
        value={{ pt: '', en: '', es: '' }} 
        onChange={() => {}} 
      />, 
      { language: 'en' }
    )
    
    const uploadTexts = screen.getAllByText('Upload')
    expect(uploadTexts.length).toBeGreaterThan(0)
  })

  it('deve renderizar botão de upload em espanhol', () => {
    renderWithI18n(
      <MultiLanguageImageUpload 
        label="Test Images" 
        value={{ pt: '', en: '', es: '' }} 
        onChange={() => {}} 
      />, 
      { language: 'es' }
    )
    
    const uploadTexts = screen.getAllByText('Cargar')
    expect(uploadTexts.length).toBeGreaterThan(0)
  })

  it('deve renderizar textos de upload em diferentes idiomas', () => {
    const expectedTexts = {
      pt: 'Carregar',
      en: 'Upload',
      es: 'Cargar'
    }
    
    const languages = ['pt', 'en', 'es'] as const
    
    languages.forEach(language => {
      const { unmount } = renderWithI18n(
        <MultiLanguageImageUpload 
          label="Test Images" 
          value={{ pt: '', en: '', es: '' }} 
          onChange={() => {}} 
        />, 
        { language }
      )
      
      // Verifica se o texto de upload está presente (pode haver múltiplos)
      const uploadTexts = screen.getAllByText(expectedTexts[language])
      expect(uploadTexts.length).toBeGreaterThan(0)
      
      unmount()
    })
  })

  it('deve manter a funcionalidade de múltiplos idiomas independente da tradução', () => {
    const languages = ['pt', 'en', 'es']
    
    languages.forEach(language => {
      const { unmount } = renderWithI18n(
        <MultiLanguageImageUpload 
          label="Test Images" 
          value={{ pt: '', en: '', es: '' }} 
          onChange={() => {}} 
        />, 
        { language }
      )
      
      // Verifica se os três campos de idioma estão presentes
      expect(screen.getByText('PT')).toBeInTheDocument()
      expect(screen.getByText('EN')).toBeInTheDocument()
      expect(screen.getByText('ES')).toBeInTheDocument()
      
      unmount()
    })
  })

  it('deve renderizar estrutura básica independente do idioma', () => {
    const languages = ['pt', 'en', 'es']
    
    languages.forEach(language => {
      const { unmount } = renderWithI18n(
        <MultiLanguageImageUpload 
          label="Test Images" 
          value={{ pt: '', en: '', es: '' }} 
          onChange={() => {}} 
        />, 
        { language }
      )
      
      // Verifica se a estrutura básica está presente
      expect(document.querySelector('.space-y-3')).toBeInTheDocument()
      expect(document.querySelector('.grid')).toBeInTheDocument()
      
      unmount()
    })
  })

  it('deve manter a estrutura de idiomas independente da tradução', () => {
    const languages = ['pt', 'en', 'es']
    
    languages.forEach(language => {
      const { unmount } = renderWithI18n(
        <MultiLanguageImageUpload 
          label="Test Images" 
          value={{ pt: '', en: '', es: '' }} 
          onChange={() => {}} 
        />, 
        { language }
      )
      
      // Verifica se o componente renderiza sem erros
      expect(document.querySelector('.space-y-3')).toBeInTheDocument()
      
      unmount()
    })
  })
})