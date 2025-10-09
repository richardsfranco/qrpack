import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithI18n, testInMultipleLanguages } from '../../../test/i18n-test-utils'
import { ImageUpload } from '../../product/ImageUpload'

describe('ImageUpload - Internacionalização', () => {
  const mockProps = {
    label: 'Test Label',
    onChange: () => {}
  }

  it('deve renderizar textos em português', () => {
    renderWithI18n(<ImageUpload {...mockProps} />, { language: 'pt' })
    
    expect(screen.getByText('Clique para carregar')).toBeInTheDocument()
    expect(screen.getByText('PNG, JPG, GIF até 10MB')).toBeInTheDocument()
  })

  it('deve renderizar textos em inglês', () => {
    renderWithI18n(<ImageUpload {...mockProps} />, { language: 'en' })
    
    expect(screen.getByText('Click to upload')).toBeInTheDocument()
    expect(screen.getByText('PNG, JPG, GIF up to 10MB')).toBeInTheDocument()
  })

  it('deve renderizar textos em espanhol', () => {
    renderWithI18n(<ImageUpload {...mockProps} />, { language: 'es' })
    
    expect(screen.getByText('Haz clic para cargar')).toBeInTheDocument()
    expect(screen.getByText('PNG, JPG, GIF hasta 10MB')).toBeInTheDocument()
  })

  it('deve renderizar textos de upload em diferentes idiomas', () => {
    testInMultipleLanguages(
      <ImageUpload label="Test Image" onChange={() => {}} />,
      (language) => {
      const expectedTexts = {
         pt: { upload: 'Clique para carregar', formats: 'PNG, JPG, GIF até 10MB' },
         en: { upload: 'Click to upload', formats: 'PNG, JPG, GIF up to 10MB' },
         es: { upload: 'Haz clic para cargar', formats: 'PNG, JPG, GIF hasta 10MB' }
       }
      
      const { unmount } = renderWithI18n(
        <ImageUpload label="Test Image" onChange={() => {}} />, 
        { language }
      )
      
      const texts = expectedTexts[language as keyof typeof expectedTexts]
      expect(screen.getByText(texts.upload)).toBeInTheDocument()
      expect(screen.getByText(texts.formats)).toBeInTheDocument()
      
      unmount()
    })
  })

  it('deve manter a funcionalidade independente do idioma', () => {
    const languages = ['pt', 'en', 'es']
    
    languages.forEach(language => {
      const { unmount } = renderWithI18n(<ImageUpload label="Test Image" onChange={() => {}} />, { language })
      
      // Verifica se o componente renderiza sem erros
      expect(document.querySelector('.space-y-2')).toBeInTheDocument()
      
      unmount()
    })
  })

  it('deve renderizar estrutura correta independente do idioma', () => {
    const languages = ['pt', 'en', 'es']
    
    languages.forEach(language => {
      const { unmount } = renderWithI18n(
        <ImageUpload 
          label="Test Image" 
          onChange={() => {}} 
        />, 
        { language }
      )

      // Verifica se a estrutura básica está presente
      expect(document.querySelector('.space-y-2')).toBeInTheDocument()
      expect(document.querySelector('label')).toBeInTheDocument()
      
      unmount()
    })
  })
})