#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const glob = require('glob');

// Configuração dos idiomas suportados
const SUPPORTED_LANGUAGES = ['pt', 'en', 'es'];
const LOCALES_DIR = 'src/i18n/locales';

// Função para carregar todas as traduções de um idioma
function loadTranslations(language) {
  const langDir = path.join(LOCALES_DIR, language);
  
  if (!fs.existsSync(langDir)) {
    console.error(`❌ Diretório de idioma não encontrado: ${langDir}`);
    return {};
  }

  const translations = {};
  const files = glob.sync('*.json', { cwd: langDir });

  files.forEach(file => {
    const namespace = path.basename(file, '.json');
    const filePath = path.join(langDir, file);
    
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      translations[namespace] = JSON.parse(content);
    } catch (error) {
      console.error(`❌ Erro ao ler arquivo ${filePath}:`, error.message);
    }
  });

  return translations;
}

// Função para extrair todas as chaves de um objeto de tradução
function extractKeys(obj, prefix = '') {
  const keys = [];
  
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    
    if (typeof value === 'object' && value !== null) {
      keys.push(...extractKeys(value, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  
  return keys;
}

// Função para encontrar chaves de tradução usadas no código
function findUsedTranslationKeys() {
  const files = glob.sync('src/**/*.{ts,tsx,js,jsx}', {
    ignore: ['**/node_modules/**', '**/dist/**', '**/build/**', '**/i18n/locales/**'],
    cwd: process.cwd()
  });

  const usedKeys = new Set();
  const keyPattern = /t\s*\(\s*['"`]([^'"`]+)['"`]/g;

  files.forEach(file => {
    const content = fs.readFileSync(file, 'utf8');
    let match;
    
    while ((match = keyPattern.exec(content)) !== null) {
      const key = match[1];
      usedKeys.add(key);
    }
  });

  return Array.from(usedKeys);
}

// Função para verificar consistência entre idiomas
function checkTranslationConsistency() {
  const allTranslations = {};
  const allKeys = {};
  
  // Carregar traduções de todos os idiomas
  SUPPORTED_LANGUAGES.forEach(lang => {
    allTranslations[lang] = loadTranslations(lang);
    allKeys[lang] = {};
    
    Object.entries(allTranslations[lang]).forEach(([namespace, translations]) => {
      allKeys[lang][namespace] = extractKeys(translations);
    });
  });

  const issues = [];
  const namespaces = new Set();
  
  // Coletar todos os namespaces
  Object.values(allKeys).forEach(langKeys => {
    Object.keys(langKeys).forEach(namespace => namespaces.add(namespace));
  });

  // Verificar cada namespace
  namespaces.forEach(namespace => {
    const allKeysInNamespace = new Set();
    
    // Coletar todas as chaves do namespace
    SUPPORTED_LANGUAGES.forEach(lang => {
      if (allKeys[lang][namespace]) {
        allKeys[lang][namespace].forEach(key => allKeysInNamespace.add(key));
      }
    });

    // Verificar chaves ausentes em cada idioma
    SUPPORTED_LANGUAGES.forEach(lang => {
      const langKeys = allKeys[lang][namespace] || [];
      const missingKeys = Array.from(allKeysInNamespace).filter(key => !langKeys.includes(key));
      
      if (missingKeys.length > 0) {
        issues.push({
          type: 'missing_keys',
          language: lang,
          namespace,
          keys: missingKeys
        });
      }
    });

    // Verificar namespaces ausentes
    SUPPORTED_LANGUAGES.forEach(lang => {
      if (!allKeys[lang][namespace]) {
        issues.push({
          type: 'missing_namespace',
          language: lang,
          namespace
        });
      }
    });
  });

  return issues;
}

// Função para verificar chaves não utilizadas
function checkUnusedKeys() {
  const usedKeys = findUsedTranslationKeys();
  const allTranslations = {};
  const unusedKeys = [];

  // Carregar todas as traduções
  SUPPORTED_LANGUAGES.forEach(lang => {
    allTranslations[lang] = loadTranslations(lang);
  });

  // Verificar chaves não utilizadas (apenas no idioma principal - pt)
  const ptTranslations = allTranslations['pt'];
  
  Object.entries(ptTranslations).forEach(([namespace, translations]) => {
    const keys = extractKeys(translations);
    
    keys.forEach(key => {
      const fullKey = `${namespace}:${key}`;
      const simpleKey = key;
      
      // Verificar se a chave é usada (com ou sem namespace)
      const isUsed = usedKeys.some(usedKey => 
        usedKey === fullKey || 
        usedKey === simpleKey ||
        usedKey === `${namespace}.${key}`
      );
      
      if (!isUsed) {
        unusedKeys.push({
          namespace,
          key,
          fullKey
        });
      }
    });
  });

  return unusedKeys;
}

// Função para gerar relatório
function generateReport() {
  console.log('🔍 Verificando traduções...\n');

  // Verificar consistência entre idiomas
  const consistencyIssues = checkTranslationConsistency();
  
  // Verificar chaves não utilizadas
  const unusedKeys = checkUnusedKeys();

  let hasIssues = false;

  // Relatório de consistência
  if (consistencyIssues.length > 0) {
    hasIssues = true;
    console.log('❌ Problemas de consistência encontrados:\n');

    const groupedIssues = consistencyIssues.reduce((acc, issue) => {
      const key = `${issue.language}-${issue.type}`;
      if (!acc[key]) acc[key] = [];
      acc[key].push(issue);
      return acc;
    }, {});

    Object.entries(groupedIssues).forEach(([key, issues]) => {
      const [language, type] = key.split('-');
      
      if (type === 'missing_namespace') {
        console.log(`📁 ${language.toUpperCase()}: Namespaces ausentes:`);
        issues.forEach(issue => {
          console.log(`  - ${issue.namespace}.json`);
        });
      } else if (type === 'missing_keys') {
        console.log(`🔑 ${language.toUpperCase()}: Chaves ausentes:`);
        issues.forEach(issue => {
          console.log(`  📁 ${issue.namespace}:`);
          issue.keys.forEach(key => {
            console.log(`    - ${key}`);
          });
        });
      }
      console.log('');
    });
  }

  // Relatório de chaves não utilizadas
  if (unusedKeys.length > 0) {
    console.log('⚠️  Chaves possivelmente não utilizadas:\n');
    
    const groupedUnused = unusedKeys.reduce((acc, item) => {
      if (!acc[item.namespace]) acc[item.namespace] = [];
      acc[item.namespace].push(item.key);
      return acc;
    }, {});

    Object.entries(groupedUnused).forEach(([namespace, keys]) => {
      console.log(`📁 ${namespace}:`);
      keys.forEach(key => {
        console.log(`  - ${key}`);
      });
      console.log('');
    });

    console.log('💡 Nota: Verifique se essas chaves realmente não são utilizadas antes de removê-las.\n');
  }

  // Resumo
  if (!hasIssues && unusedKeys.length === 0) {
    console.log('✅ Todas as traduções estão consistentes!');
    return true;
  } else {
    console.log('📊 Resumo:');
    if (consistencyIssues.length > 0) {
      console.log(`  - ${consistencyIssues.length} problemas de consistência`);
    }
    if (unusedKeys.length > 0) {
      console.log(`  - ${unusedKeys.length} chaves possivelmente não utilizadas`);
    }
    console.log('');
    console.log('💡 Sugestões:');
    console.log('1. Adicione as chaves ausentes nos arquivos de tradução correspondentes');
    console.log('2. Verifique se as chaves não utilizadas podem ser removidas');
    console.log('3. Mantenha a consistência entre todos os idiomas suportados');
    
    return consistencyIssues.length === 0; // Só falha se houver problemas críticos
  }
}

// Executar verificação
const success = generateReport();

// Sair com código de erro se houver problemas críticos
process.exit(success ? 0 : 1);