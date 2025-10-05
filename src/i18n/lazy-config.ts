import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import Backend from 'i18next-http-backend';

// Configuração com lazy loading
i18n
  .use(Backend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    debug: false,
    
    interpolation: {
      escapeValue: false,
    },
    
    detection: {
      order: ['navigator', 'htmlTag', 'localStorage'],
      caches: ['localStorage'],
    },
    
    ns: ['common', 'productForm', 'login', 'register', 'companySetup', 'productList', 'dashboard', 'admin'],
    defaultNS: 'common',
    
    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
      
      // Configurações de cache
      requestOptions: {
        cache: 'default',
      },
      
      // Configurações de retry
      crossDomain: false,
      withCredentials: false,
      
      // Configurações de timeout
      requestTimeout: 5000,
      
      // Configurações de parsing
      parse: (data: string) => JSON.parse(data),
      
      // Configurações de reload
      reloadInterval: false,
    },
    
    // Configurações de carregamento
    load: 'languageOnly',
    preload: ['en'], // Pré-carrega apenas o inglês
    
    // Configurações de fallback
    supportedLngs: ['en', 'es', 'pt'],
    nonExplicitSupportedLngs: true,
    
    // Configurações de performance
    partialBundledLanguages: true,
    
    // Configurações de React
    react: {
      useSuspense: true,
      bindI18n: 'languageChanged loaded',
      bindI18nStore: 'added removed',
      transEmptyNodeValue: '',
      transSupportBasicHtmlNodes: true,
      transKeepBasicHtmlNodesFor: ['br', 'strong', 'i'],
    },
  });

export default i18n;