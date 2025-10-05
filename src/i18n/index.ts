import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import commonEN from './locales/en/common.json';
import companySetupEN from './locales/en/companySetup.json';
import productFormEN from './locales/en/productForm.json';
import loginEN from './locales/en/login.json';
import registerEN from './locales/en/register.json';
import productListEN from './locales/en/productList.json';

import commonES from './locales/es/common.json';
import companySetupES from './locales/es/companySetup.json';
import productFormES from './locales/es/productForm.json';
import loginES from './locales/es/login.json';
import registerES from './locales/es/register.json';
import productListES from './locales/es/productList.json';

import commonPT from './locales/pt/common.json';
import companySetupPT from './locales/pt/companySetup.json';
import productFormPT from './locales/pt/productForm.json';
import loginPT from './locales/pt/login.json';
import registerPT from './locales/pt/register.json';
import productListPT from './locales/pt/productList.json';

import dashboardEN from './locales/en/dashboard.json';
import dashboardES from './locales/es/dashboard.json';
import dashboardPT from './locales/pt/dashboard.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['navigator', 'htmlTag'],
      caches: ['localStorage'],
    },
    ns: ['common', 'productForm', 'login', 'register', 'companySetup', 'productList', 'dashboard'],
    defaultNS: 'common',
    resources: {
      en: {
        common: commonEN,
        companySetup: companySetupEN,
        productForm: productFormEN,
        login: loginEN,
        register: registerEN,
        productList: productListEN,
        dashboard: dashboardEN,
      },
      es: {
        common: commonES,
        companySetup: companySetupES,
        productForm: productFormES,
        login: loginES,
        register: registerES,
        productList: productListES,
        dashboard: dashboardES,
      },
      pt: {
        common: commonPT,
        companySetup: companySetupPT,
        productForm: productFormPT,
        login: loginPT,
        register: registerPT,
        productList: productListPT,
        dashboard: dashboardPT,
      },
    },
  });

export default i18n;