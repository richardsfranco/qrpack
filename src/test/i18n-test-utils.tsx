import React, { ReactElement } from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { I18nextProvider } from 'react-i18next'
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

// Traduções de teste
const testTranslations = {
  pt: {
    common: {
      clickToUpload: 'Clique para carregar',
      fileFormats: 'PNG, JPG, GIF até 10MB',
      upload: 'Carregar',
      loading: 'Carregando...',
      save: 'Salvar',
      delete: 'Excluir',
      edit: 'Editar',
      cancel: 'Cancelar',
      confirm: 'Confirmar',
      close: 'Fechar',
      products: 'Produtos',
      newProduct: 'Novo Produto',
      editProduct: 'Editar Produto'
    },
    productForm: {
      productName: 'Nome do Produto',
      description: 'Descrição',
      category: 'Categoria',
      price: 'Preço',
      saveProduct: 'Salvar Produto'
    },
    productList: {
      managePackages: 'Gerencie suas embalagens e QR Codes',
      searchProducts: 'Buscar produtos...',
      filter: 'Filtrar',
      viewQRCode: 'Ver QR Code',
      duplicateProduct: 'Duplicar Produto',
      deleteProduct: 'Excluir Produto',
      viewPublicPage: 'Ver Página Pública',
      confirmDeletion: 'Confirmar Exclusão',
      close: 'Fechar',
      confirm: 'Confirmar',
      downloadQRCode: 'Baixar QR Code'
    },
    login: {
      email: 'Email',
      password: 'Senha',
      signIn: 'Entrar',
      signUp: 'Cadastrar'
    }
  },
  en: {
    common: {
      clickToUpload: 'Click to upload',
      fileFormats: 'PNG, JPG, GIF up to 10MB',
      upload: 'Upload',
      loading: 'Loading...',
      save: 'Save',
      delete: 'Delete',
      edit: 'Edit',
      cancel: 'Cancel',
      confirm: 'Confirm',
      close: 'Close',
      products: 'Products',
      newProduct: 'New Product',
      editProduct: 'Edit Product'
    },
    productForm: {
      productName: 'Product Name',
      description: 'Description',
      category: 'Category',
      price: 'Price',
      saveProduct: 'Save Product'
    },
    productList: {
      managePackages: 'Manage your packages and QR Codes',
      searchProducts: 'Search products...',
      filter: 'Filter',
      viewQRCode: 'View QR Code',
      duplicateProduct: 'Duplicate Product',
      deleteProduct: 'Delete Product',
      viewPublicPage: 'View Public Page',
      confirmDeletion: 'Confirm Deletion',
      close: 'Close',
      confirm: 'Confirm',
      downloadQRCode: 'Download QR Code'
    },
    login: {
      email: 'Email',
      password: 'Password',
      signIn: 'Sign In',
      signUp: 'Sign Up'
    }
  },
  es: {
    common: {
      clickToUpload: 'Haz clic para cargar',
      fileFormats: 'PNG, JPG, GIF hasta 10MB',
      upload: 'Cargar',
      loading: 'Cargando...',
      save: 'Guardar',
      delete: 'Eliminar',
      edit: 'Editar',
      cancel: 'Cancelar',
      confirm: 'Confirmar',
      close: 'Cerrar',
      products: 'Productos',
      newProduct: 'Nuevo Producto',
      editProduct: 'Editar Producto'
    },
    productForm: {
      productName: 'Nombre del Producto',
      description: 'Descripción',
      category: 'Categoría',
      price: 'Precio',
      saveProduct: 'Guardar Producto'
    },
    productList: {
      managePackages: 'Gestiona tus paquetes y códigos QR',
      searchProducts: 'Buscar productos...',
      filter: 'Filtrar',
      viewQRCode: 'Ver código QR',
      duplicateProduct: 'Duplicar Producto',
      deleteProduct: 'Eliminar Producto',
      viewPublicPage: 'Ver Página Pública',
      confirmDeletion: 'Confirmar Eliminación',
      close: 'Cerrar',
      confirm: 'Confirmar',
      downloadQRCode: 'Descargar código QR'
    },
    login: {
      email: 'Correo',
      password: 'Contraseña',
      signIn: 'Iniciar Sesión',
      signUp: 'Registrarse'
    }
  }
}

// Configuração do i18n para testes
const createTestI18n = (language: string = 'pt') => {
  const testI18n = i18n.createInstance()
  
  testI18n
    .use(initReactI18next)
    .init({
      lng: language,
      fallbackLng: 'pt',
      debug: false,
      interpolation: {
        escapeValue: false,
      },
      resources: testTranslations,
    })

  return testI18n
}

// Provider customizado para testes
interface I18nTestProviderProps {
  children: React.ReactNode
  language?: string
}

export const I18nTestProvider: React.FC<I18nTestProviderProps> = ({ 
  children, 
  language = 'pt' 
}) => {
  const testI18n = createTestI18n(language)
  
  return (
    <I18nextProvider i18n={testI18n}>
      {children}
    </I18nextProvider>
  )
}

// Função de render customizada para testes de i18n
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  language?: string
}

export const renderWithI18n = (
  ui: ReactElement,
  options: CustomRenderOptions = {}
) => {
  const { language = 'pt', ...renderOptions } = options

  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <I18nTestProvider language={language}>
      {children}
    </I18nTestProvider>
  )

  return render(ui, { wrapper: Wrapper, ...renderOptions })
}

// Função para testar componente em múltiplos idiomas
export const testInMultipleLanguages = (
  component: ReactElement,
  testFn: (language: string) => void,
  languages: string[] = ['pt', 'en', 'es']
) => {
  languages.forEach(language => {
    testFn(language)
  })
}

// Função para verificar se todas as traduções estão presentes
export const checkTranslationKeys = (
  namespace: string,
  keys: string[],
  languages: string[] = ['pt', 'en', 'es']
) => {
  const missingKeys: { [key: string]: string[] } = {}

  languages.forEach(lang => {
    const translations = testTranslations[lang as keyof typeof testTranslations]
    const namespaceTranslations = translations[namespace as keyof typeof translations]
    
    if (!namespaceTranslations) {
      missingKeys[lang] = keys
      return
    }

    const missing = keys.filter(key => !(key in namespaceTranslations))
    if (missing.length > 0) {
      missingKeys[lang] = missing
    }
  })

  return missingKeys
}

export { testTranslations }