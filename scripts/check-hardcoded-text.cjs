#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const glob = require('glob');

// Padrões para detectar textos hardcoded em português
const HARDCODED_PATTERNS = [
  // Textos comuns em português
  /["'`](?:Clique|Carregar|Carregando|Salvar|Cancelar|Confirmar|Deletar|Editar|Adicionar|Remover|Buscar|Pesquisar|Filtrar|Ordenar|Exportar|Importar|Visualizar|Baixar|Upload|Download)["'`]/gi,
  
  // Mensagens de erro/sucesso
  /["'`](?:Erro|Sucesso|Aviso|Atenção|Confirmação|Operação realizada|Dados salvos|Falha ao|Não foi possível|Tente novamente)["'`]/gi,
  
  // Textos de formulário
  /["'`](?:Nome|Email|Senha|Telefone|Endereço|Cidade|Estado|País|CEP|Empresa|Descrição|Observações)["'`]/gi,
  
  // Textos de navegação
  /["'`](?:Início|Home|Dashboard|Configurações|Perfil|Sair|Entrar|Registrar|Login|Logout)["'`]/gi,
  
  // Textos específicos do domínio
  /["'`](?:Embalagem|Produto|QR Code|Código|Categoria|Fabricante|Ingredientes|Alérgenos|Informações nutricionais|Modo de preparo)["'`]/gi,
  
  // Formatos de arquivo e unidades
  /["'`](?:PNG|JPG|JPEG|GIF|PDF|até \d+MB|MB|KB|GB)["'`]/gi,
  
  // Datas e tempo
  /["'`](?:Janeiro|Fevereiro|Março|Abril|Maio|Junho|Julho|Agosto|Setembro|Outubro|Novembro|Dezembro|Segunda|Terça|Quarta|Quinta|Sexta|Sábado|Domingo)["'`]/gi
];

// Arquivos e diretórios a serem ignorados
const IGNORE_PATTERNS = [
  '**/node_modules/**',
  '**/dist/**',
  '**/build/**',
  '**/*.test.*',
  '**/*.spec.*',
  '**/scripts/**',
  '**/i18n/locales/**', // Ignorar arquivos de tradução
  '**/*.md',
  '**/*.json',
  '**/.env*'
];

// Exceções - textos que podem estar hardcoded legitimamente
const EXCEPTIONS = [
  'PNG', 'JPG', 'JPEG', 'GIF', 'PDF', // Formatos de arquivo
  'MB', 'KB', 'GB', // Unidades
  'API', 'URL', 'HTTP', 'HTTPS', // Termos técnicos
  'ID', 'UUID', 'CSS', 'HTML', 'JS', 'TS' // Abreviações técnicas
];

function findHardcodedText() {
  const files = glob.sync('src/**/*.{ts,tsx,js,jsx}', {
    ignore: IGNORE_PATTERNS,
    cwd: process.cwd()
  });

  const issues = [];

  files.forEach(file => {
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n');

    lines.forEach((line, lineIndex) => {
      // Ignorar comentários
      if (line.trim().startsWith('//') || line.trim().startsWith('/*') || line.trim().startsWith('*')) {
        return;
      }

      // Ignorar imports
      if (line.trim().startsWith('import ') || line.trim().startsWith('export ')) {
        return;
      }

      HARDCODED_PATTERNS.forEach(pattern => {
        const matches = line.match(pattern);
        if (matches) {
          matches.forEach(match => {
            const cleanMatch = match.replace(/["'`]/g, '');
            
            // Verificar se é uma exceção
            if (!EXCEPTIONS.includes(cleanMatch)) {
              issues.push({
                file,
                line: lineIndex + 1,
                text: match,
                context: line.trim()
              });
            }
          });
        }
      });
    });
  });

  return issues;
}

function generateReport(issues) {
  if (issues.length === 0) {
    console.log('✅ Nenhum texto hardcoded encontrado!');
    return true;
  }

  console.log(`❌ Encontrados ${issues.length} textos hardcoded:`);
  console.log('');

  const groupedByFile = issues.reduce((acc, issue) => {
    if (!acc[issue.file]) {
      acc[issue.file] = [];
    }
    acc[issue.file].push(issue);
    return acc;
  }, {});

  Object.entries(groupedByFile).forEach(([file, fileIssues]) => {
    console.log(`📁 ${file}:`);
    fileIssues.forEach(issue => {
      console.log(`  Linha ${issue.line}: ${issue.text}`);
      console.log(`    Contexto: ${issue.context}`);
    });
    console.log('');
  });

  console.log('💡 Sugestões:');
  console.log('1. Substitua textos hardcoded por chaves de tradução usando t("chave")');
  console.log('2. Adicione as traduções nos arquivos src/i18n/locales/*/');
  console.log('3. Importe useTranslation do react-i18next nos componentes');
  
  return false;
}

// Executar verificação
const issues = findHardcodedText();
const success = generateReport(issues);

// Sair com código de erro se houver problemas (para CI/CD)
process.exit(success ? 0 : 1);