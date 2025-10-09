#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const glob = require('glob');

// Configuração
const CONFIG = {
  supportedLanguages: ['pt', 'en', 'es'],
  localesDir: 'public/locales',
  sourceDir: 'src',
  excludePatterns: [
    '**/node_modules/**',
    '**/dist/**',
    '**/build/**',
    '**/test/**',
    '**/tests/**',
    '**/*.test.*',
    '**/*.spec.*',
    '**/scripts/**',
    '**/i18n/locales/**'
  ],
  // Padrões para detectar chaves de tradução no código
  translationPatterns: [
    // t("key") ou t('key') ou t(`key`) - mais específico para evitar false positives
    /\bt\s*\(\s*['"`]([a-zA-Z][a-zA-Z0-9_.-]*(?::[a-zA-Z][a-zA-Z0-9_.-]*)?)['"`]/g,
    // useTranslation hook com namespace
    /useTranslation\s*\(\s*['"`]([a-zA-Z][a-zA-Z0-9_.-]+)['"`]/g,
    // i18n.t("key")
    /i18n\.t\s*\(\s*['"`]([a-zA-Z][a-zA-Z0-9_.-]*(?::[a-zA-Z][a-zA-Z0-9_.-]*)?)['"`]/g
  ],
  
  // Padrões para ignorar (false positives comuns)
  ignorePatterns: [
    /\.split\s*\(\s*['"`][^'"`]*['"`]\)/g,
    /\.createElement\s*\(\s*['"`][^'"`]*['"`]\)/g,
    /\.getContext\s*\(\s*['"`][^'"`]*['"`]\)/g,
    /canvas/,
    /2d/,
    /^[a-z]$/,
    /^\.$/, 
    /^\/$/
  ]
};

class TranslationValidator {
  constructor() {
    this.usedKeys = new Set();
    this.availableKeys = {};
    this.namespaces = new Set();
    this.issues = {
      missingKeys: [],
      missingNamespaces: [],
      unusedKeys: [],
      inconsistentKeys: [],
      invalidKeyFormats: []
    };
  }

  // Carregar todas as traduções de um idioma
  loadTranslations(language) {
    const langDir = path.join(CONFIG.localesDir, language);
    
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
        this.namespaces.add(namespace);
      } catch (error) {
        console.error(`❌ Erro ao ler arquivo ${filePath}:`, error.message);
      }
    });

    return translations;
  }

  // Extrair todas as chaves de um objeto de tradução (suporte a chaves aninhadas)
  extractKeys(obj, prefix = '') {
    const keys = [];
    
    for (const [key, value] of Object.entries(obj)) {
      const fullKey = prefix ? `${prefix}.${key}` : key;
      
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        keys.push(...this.extractKeys(value, fullKey));
      } else {
        keys.push(fullKey);
      }
    }
    
    return keys;
  }

  // Encontrar todas as chaves de tradução usadas no código
  findUsedTranslationKeys() {
    const files = glob.sync(`${CONFIG.sourceDir}/**/*.{ts,tsx,js,jsx}`, {
      ignore: CONFIG.excludePatterns,
      cwd: process.cwd()
    });

    const usedKeys = new Set();
    const keyDetails = [];

    files.forEach(file => {
      const content = fs.readFileSync(file, 'utf8');
      const lines = content.split('\n');
      
      lines.forEach((line, lineIndex) => {
        CONFIG.translationPatterns.forEach((pattern, patternIndex) => {
          let match;
          const regex = new RegExp(pattern.source, pattern.flags);
          
          while ((match = regex.exec(line)) !== null) {
            const key = match[1];
            
            // Ignorar namespaces do useTranslation (padrão index 1)
            if (patternIndex === 1 && line.includes('useTranslation')) {
              continue;
            }
            
            // Verificar se a chave deve ser ignorada (false positive)
            const shouldIgnore = CONFIG.ignorePatterns.some(ignorePattern => {
              if (ignorePattern.test) {
                return ignorePattern.test(key) || ignorePattern.test(line);
              }
              return false;
            });
            
            if (shouldIgnore) {
              continue;
            }
            
            usedKeys.add(key);
            
            keyDetails.push({
              key,
              file,
              line: lineIndex + 1,
              context: line.trim()
            });

            // Validar formato da chave
            this.validateKeyFormat(key, file, lineIndex + 1);
          }
        });
      });
    });

    this.usedKeys = usedKeys;
    return { usedKeys: Array.from(usedKeys), keyDetails };
  }

  // Validar formato das chaves de tradução
  validateKeyFormat(key, file, line) {
    // Verificar se a chave tem formato válido
    if (key.includes('..') || key.startsWith('.') || key.endsWith('.')) {
      this.issues.invalidKeyFormats.push({
        key,
        file,
        line,
        reason: 'Formato inválido: pontos consecutivos ou no início/fim'
      });
    }

    // Verificar caracteres especiais
    if (!/^[a-zA-Z0-9._:-]+$/.test(key)) {
      this.issues.invalidKeyFormats.push({
        key,
        file,
        line,
        reason: 'Contém caracteres especiais não permitidos'
      });
    }
  }

  // Carregar todas as traduções disponíveis
  loadAllTranslations() {
    CONFIG.supportedLanguages.forEach(lang => {
      this.availableKeys[lang] = this.loadTranslations(lang);
    });
  }

  // Verificar chaves ausentes
  checkMissingKeys() {
    const usedKeysArray = Array.from(this.usedKeys);
    
    usedKeysArray.forEach(usedKey => {
      CONFIG.supportedLanguages.forEach(lang => {
        const translations = this.availableKeys[lang];
        
        if (!this.isKeyAvailable(usedKey, translations)) {
          this.issues.missingKeys.push({
            key: usedKey,
            language: lang,
            namespace: this.extractNamespace(usedKey),
            simpleKey: this.extractSimpleKey(usedKey)
          });
        }
      });
    });
  }

  // Verificar se uma chave está disponível nas traduções
  isKeyAvailable(key, translations) {
    // Tentar diferentes formatos de chave
    const formats = this.getKeyFormats(key);
    
    return formats.some(format => {
      const { namespace, simpleKey } = format;
      
      if (namespace && translations[namespace]) {
        return this.hasNestedKey(translations[namespace], simpleKey);
      }
      
      // Verificar em todos os namespaces se não especificado
      if (!namespace) {
        return Object.values(translations).some(namespaceTranslations => 
          this.hasNestedKey(namespaceTranslations, simpleKey)
        );
      }
      
      return false;
    });
  }

  // Gerar diferentes formatos possíveis para uma chave
  getKeyFormats(key) {
    const formats = [];
    
    // Formato com namespace (namespace:key)
    if (key.includes(':')) {
      const [namespace, ...keyParts] = key.split(':');
      formats.push({
        namespace,
        simpleKey: keyParts.join(':')
      });
    }
    
    // Formato sem namespace
    formats.push({
      namespace: null,
      simpleKey: key
    });
    
    return formats;
  }

  // Verificar se uma chave aninhada existe
  hasNestedKey(obj, key) {
    const keys = key.split('.');
    let current = obj;
    
    for (const k of keys) {
      if (current && typeof current === 'object' && k in current) {
        current = current[k];
      } else {
        return false;
      }
    }
    
    return true;
  }

  // Extrair namespace de uma chave
  extractNamespace(key) {
    return key.includes(':') ? key.split(':')[0] : null;
  }

  // Extrair chave simples (sem namespace)
  extractSimpleKey(key) {
    return key.includes(':') ? key.split(':').slice(1).join(':') : key;
  }

  // Verificar chaves não utilizadas
  checkUnusedKeys() {
    const ptTranslations = this.availableKeys['pt'] || {};
    
    Object.entries(ptTranslations).forEach(([namespace, translations]) => {
      const keys = this.extractKeys(translations);
      
      keys.forEach(key => {
        const possibleFormats = [
          `${namespace}:${key}`,
          key,
          `${namespace}.${key}`
        ];
        
        const isUsed = possibleFormats.some(format => this.usedKeys.has(format));
        
        if (!isUsed) {
          this.issues.unusedKeys.push({
            namespace,
            key,
            fullKey: `${namespace}:${key}`
          });
        }
      });
    });
  }

  // Verificar consistência entre idiomas
  checkConsistency() {
    const allNamespaces = Array.from(this.namespaces);
    
    allNamespaces.forEach(namespace => {
      const allKeysInNamespace = new Set();
      
      // Coletar todas as chaves do namespace
      CONFIG.supportedLanguages.forEach(lang => {
        const translations = this.availableKeys[lang];
        if (translations[namespace]) {
          const keys = this.extractKeys(translations[namespace]);
          keys.forEach(key => allKeysInNamespace.add(key));
        }
      });

      // Verificar chaves ausentes em cada idioma
      CONFIG.supportedLanguages.forEach(lang => {
        const translations = this.availableKeys[lang];
        
        if (!translations[namespace]) {
          this.issues.missingNamespaces.push({
            language: lang,
            namespace
          });
        } else {
          const langKeys = this.extractKeys(translations[namespace]);
          const missingKeys = Array.from(allKeysInNamespace).filter(key => !langKeys.includes(key));
          
          missingKeys.forEach(key => {
            this.issues.inconsistentKeys.push({
              language: lang,
              namespace,
              key
            });
          });
        }
      });
    });
  }

  // Gerar relatório detalhado
  generateReport() {
    console.log('🔍 Validação Completa de Traduções\n');
    console.log('=' .repeat(50));
    
    let hasErrors = false;
    let hasWarnings = false;

    // Relatório de chaves ausentes (ERRO CRÍTICO)
    if (this.issues.missingKeys.length > 0) {
      hasErrors = true;
      console.log('\n❌ CHAVES AUSENTES (ERRO CRÍTICO):');
      console.log('-'.repeat(40));
      
      const groupedMissing = this.groupBy(this.issues.missingKeys, 'language');
      
      Object.entries(groupedMissing).forEach(([lang, keys]) => {
        console.log(`\n🌐 ${lang.toUpperCase()}:`);
        const byNamespace = this.groupBy(keys, 'namespace');
        
        Object.entries(byNamespace).forEach(([namespace, namespaceKeys]) => {
          console.log(`  📁 ${namespace || 'SEM_NAMESPACE'}:`);
          namespaceKeys.forEach(item => {
            console.log(`    - ${item.simpleKey}`);
          });
        });
      });
    }

    // Relatório de formatos inválidos (ERRO CRÍTICO)
    if (this.issues.invalidKeyFormats.length > 0) {
      hasErrors = true;
      console.log('\n❌ FORMATOS DE CHAVE INVÁLIDOS:');
      console.log('-'.repeat(40));
      
      this.issues.invalidKeyFormats.forEach(issue => {
        console.log(`  📄 ${issue.file}:${issue.line}`);
        console.log(`    Chave: "${issue.key}"`);
        console.log(`    Motivo: ${issue.reason}`);
      });
    }

    // Relatório de namespaces ausentes (ERRO)
    if (this.issues.missingNamespaces.length > 0) {
      hasErrors = true;
      console.log('\n⚠️  NAMESPACES AUSENTES:');
      console.log('-'.repeat(40));
      
      const groupedNamespaces = this.groupBy(this.issues.missingNamespaces, 'language');
      Object.entries(groupedNamespaces).forEach(([lang, namespaces]) => {
        console.log(`\n🌐 ${lang.toUpperCase()}:`);
        namespaces.forEach(item => {
          console.log(`  - ${item.namespace}.json`);
        });
      });
    }

    // Relatório de inconsistências (AVISO)
    if (this.issues.inconsistentKeys.length > 0) {
      hasWarnings = true;
      console.log('\n⚠️  CHAVES INCONSISTENTES ENTRE IDIOMAS:');
      console.log('-'.repeat(40));
      
      const groupedInconsistent = this.groupBy(this.issues.inconsistentKeys, 'language');
      Object.entries(groupedInconsistent).forEach(([lang, keys]) => {
        console.log(`\n🌐 ${lang.toUpperCase()}:`);
        const byNamespace = this.groupBy(keys, 'namespace');
        
        Object.entries(byNamespace).forEach(([namespace, namespaceKeys]) => {
          console.log(`  📁 ${namespace}:`);
          namespaceKeys.forEach(item => {
            console.log(`    - ${item.key}`);
          });
        });
      });
    }

    // Relatório de chaves não utilizadas (INFORMATIVO)
    if (this.issues.unusedKeys.length > 0) {
      console.log('\n💡 CHAVES POSSIVELMENTE NÃO UTILIZADAS:');
      console.log('-'.repeat(40));
      
      const groupedUnused = this.groupBy(this.issues.unusedKeys, 'namespace');
      Object.entries(groupedUnused).forEach(([namespace, keys]) => {
        console.log(`\n📁 ${namespace}:`);
        keys.slice(0, 10).forEach(item => { // Limitar a 10 para não poluir
          console.log(`  - ${item.key}`);
        });
        if (keys.length > 10) {
          console.log(`  ... e mais ${keys.length - 10} chaves`);
        }
      });
      console.log('\n💡 Nota: Verifique manualmente antes de remover essas chaves.');
    }

    // Estatísticas
    console.log('\n📊 ESTATÍSTICAS:');
    console.log('-'.repeat(40));
    console.log(`🔑 Chaves usadas no código: ${this.usedKeys.size}`);
    console.log(`🌐 Idiomas suportados: ${CONFIG.supportedLanguages.join(', ')}`);
    console.log(`📁 Namespaces encontrados: ${this.namespaces.size}`);
    console.log(`❌ Chaves ausentes: ${this.issues.missingKeys.length}`);
    console.log(`⚠️  Inconsistências: ${this.issues.inconsistentKeys.length}`);
    console.log(`💡 Chaves não utilizadas: ${this.issues.unusedKeys.length}`);

    // Resumo final
    console.log('\n' + '='.repeat(50));
    if (!hasErrors && !hasWarnings) {
      console.log('✅ TODAS AS TRADUÇÕES ESTÃO VÁLIDAS!');
      return true;
    } else {
      if (hasErrors) {
        console.log('❌ ERROS CRÍTICOS ENCONTRADOS - CORREÇÃO NECESSÁRIA');
      }
      if (hasWarnings) {
        console.log('⚠️  AVISOS ENCONTRADOS - RECOMENDA-SE CORREÇÃO');
      }
      
      console.log('\n💡 PRÓXIMOS PASSOS:');
      console.log('1. Corrija as chaves ausentes adicionando-as aos arquivos de tradução');
      console.log('2. Corrija formatos inválidos de chaves');
      console.log('3. Adicione namespaces ausentes');
      console.log('4. Mantenha consistência entre todos os idiomas');
      
      return !hasErrors; // Só falha se houver erros críticos
    }
  }

  // Utilitário para agrupar arrays por propriedade
  groupBy(array, property) {
    return array.reduce((acc, item) => {
      const key = item[property] || 'undefined';
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {});
  }

  // Executar validação completa
  async validate() {
    console.log('🚀 Iniciando validação de traduções...\n');
    
    // 1. Carregar todas as traduções
    this.loadAllTranslations();
    
    // 2. Encontrar chaves usadas no código
    const { usedKeys, keyDetails } = this.findUsedTranslationKeys();
    console.log(`✅ Encontradas ${usedKeys.length} chaves de tradução no código`);
    
    // 3. Verificar chaves ausentes
    this.checkMissingKeys();
    
    // 4. Verificar chaves não utilizadas
    this.checkUnusedKeys();
    
    // 5. Verificar consistência entre idiomas
    this.checkConsistency();
    
    // 6. Gerar relatório
    return this.generateReport();
  }
}

// Executar validação
async function main() {
  const validator = new TranslationValidator();
  const success = await validator.validate();
  
  // Sair com código de erro se houver problemas críticos
  process.exit(success ? 0 : 1);
}

// Executar apenas se chamado diretamente
if (require.main === module) {
  main().catch(error => {
    console.error('❌ Erro durante a validação:', error);
    process.exit(1);
  });
}

module.exports = TranslationValidator;