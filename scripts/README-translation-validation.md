# Sistema de Validação de Traduções

Este documento descreve o sistema automatizado de validação de traduções implementado no projeto qrPack.

## 📋 Visão Geral

O sistema de validação garante que:
- Todas as chaves de tradução usadas no código existam nos arquivos de tradução
- Todos os idiomas suportados tenham as mesmas chaves
- Não existam textos hardcoded em português no código
- As chaves de tradução sigam formatos válidos

## 🛠️ Scripts Disponíveis

### 1. Validação Completa (Recomendado)
```bash
npm run i18n:validate
```
- **Função**: Executa validação completa de traduções
- **Verifica**: Chaves ausentes, formatos inválidos, inconsistências, chaves não utilizadas
- **Uso**: Desenvolvimento e CI/CD
- **Falha**: Apenas em erros críticos (chaves ausentes, formatos inválidos)

### 2. Validação Estrita
```bash
npm run i18n:validate-strict
```
- **Função**: Validação completa com critérios mais rigorosos
- **Verifica**: Tudo da validação normal + avisos como erros
- **Uso**: Antes de releases importantes
- **Falha**: Em qualquer inconsistência encontrada

### 3. Verificação de Texto Hardcoded
```bash
npm run i18n:check-hardcoded
```
- **Função**: Detecta textos em português hardcoded no código
- **Verifica**: Padrões de texto em português que deveriam usar traduções
- **Uso**: Desenvolvimento contínuo

### 4. Verificação de Traduções Ausentes (Legacy)
```bash
npm run i18n:check-missing
```
- **Função**: Script legado para verificar traduções ausentes
- **Status**: Substituído pelo `i18n:validate`, mantido para compatibilidade

## 🔍 Tipos de Validação

### ❌ Erros Críticos (Falham o Build)

1. **Chaves Ausentes**
   ```
   ❌ CHAVES AUSENTES (ERRO CRÍTICO):
   🌐 EN:
     📁 productForm:
       - ingredients
       - allergens
   ```

2. **Formatos Inválidos**
   ```
   ❌ FORMATOS DE CHAVE INVÁLIDOS:
     📄 src/pages/Product.tsx:45
       Chave: "product..name"
       Motivo: Formato inválido: pontos consecutivos
   ```

3. **Namespaces Ausentes**
   ```
   ⚠️ NAMESPACES AUSENTES:
   🌐 ES:
     - productForm.json
   ```

### ⚠️ Avisos (Não Falham o Build)

1. **Inconsistências Entre Idiomas**
   ```
   ⚠️ CHAVES INCONSISTENTES ENTRE IDIOMAS:
   🌐 ES:
     📁 common:
       - newFeature
   ```

2. **Chaves Não Utilizadas**
   ```
   💡 CHAVES POSSIVELMENTE NÃO UTILIZADAS:
   📁 common:
     - oldFeature
     - deprecatedText
   ```

## 📁 Estrutura de Arquivos

```
public/locales/
├── pt/
│   ├── common.json
│   ├── productForm.json
│   └── admin.json
├── en/
│   ├── common.json
│   ├── productForm.json
│   └── admin.json
└── es/
    ├── common.json
    ├── productForm.json
    └── admin.json

scripts/
├── validate-translations.cjs    # Script principal (novo)
├── check-hardcoded-text.cjs    # Verificação de texto hardcoded
├── check-missing-translations.cjs # Script legado
└── README-translation-validation.md # Esta documentação
```

## 🎯 Formatos de Chave Suportados

### ✅ Formatos Válidos

```typescript
// Com namespace explícito
t('common:productNotFound')
t('productForm:ingredients')

// Sem namespace (busca em todos os namespaces)
t('ingredients')
t('save')

// Chaves aninhadas
t('user.profile.name')
t('common:errors.network')

// Hook com namespace
const { t } = useTranslation('productForm');
t('ingredients'); // Automaticamente usa o namespace productForm
```

### ❌ Formatos Inválidos

```typescript
// Pontos consecutivos
t('product..name')

// Início/fim com ponto
t('.productName')
t('productName.')

// Caracteres especiais
t('product-name!')
t('product name')
t('product@name')
```

## 🔧 Configuração

### Idiomas Suportados
```javascript
const CONFIG = {
  supportedLanguages: ['pt', 'en', 'es'],
  localesDir: 'public/locales',
  sourceDir: 'src'
};
```

### Padrões de Detecção
O sistema detecta automaticamente:
- `t("chave")` ou `t('chave')`
- `t("namespace:chave")`
- `useTranslation("namespace")`
- `i18n.t("chave")`

## 🚀 Integração com CI/CD

### GitHub Actions
O workflow `.github/workflows/translation-validation.yml` executa automaticamente:
- Em push para `main` ou `develop`
- Em pull requests
- Quando arquivos de tradução ou código são modificados

### Comandos de Build
```bash
# Build de produção (inclui validação)
npm run build

# Build de desenvolvimento (sem validação)
npm run build:dev
```

## 🐛 Resolução de Problemas

### Problema: "Chave não encontrada"
```bash
❌ CHAVES AUSENTES:
🌐 EN:
  📁 common:
    - newFeature
```

**Solução:**
1. Adicione a chave no arquivo `public/locales/en/common.json`
2. Ou corrija a chave no código se estiver incorreta

### Problema: "Namespace ausente"
```bash
⚠️ NAMESPACES AUSENTES:
🌐 ES:
  - newNamespace.json
```

**Solução:**
1. Crie o arquivo `public/locales/es/newNamespace.json`
2. Copie a estrutura de outro idioma e traduza

### Problema: "Formato inválido"
```bash
❌ FORMATOS DE CHAVE INVÁLIDOS:
  Chave: "product..name"
```

**Solução:**
1. Corrija o formato da chave: `product.name`
2. Use apenas letras, números, pontos, dois pontos e underscores

## 📊 Relatório de Exemplo

```
🔍 Validação Completa de Traduções

==================================================

✅ TODAS AS TRADUÇÕES ESTÃO VÁLIDAS!

📊 ESTATÍSTICAS:
🔑 Chaves usadas no código: 127
🌐 Idiomas suportados: pt, en, es
📁 Namespaces encontrados: 5
❌ Chaves ausentes: 0
⚠️ Inconsistências: 0
💡 Chaves não utilizadas: 3

==================================================
```

## 🔄 Fluxo de Trabalho Recomendado

1. **Durante o Desenvolvimento:**
   ```bash
   npm run i18n:validate
   ```

2. **Antes de Commit:**
   ```bash
   npm run i18n:check-hardcoded
   npm run i18n:validate
   ```

3. **Antes de Release:**
   ```bash
   npm run i18n:validate-strict
   ```

4. **Em Caso de Problemas:**
   - Leia o relatório detalhado
   - Corrija os erros críticos primeiro
   - Considere corrigir avisos para melhor qualidade

## 🎯 Benefícios

- **Prevenção de Bugs**: Detecta problemas antes da produção
- **Consistência**: Garante que todos os idiomas tenham as mesmas funcionalidades
- **Manutenibilidade**: Facilita a adição de novos idiomas
- **Qualidade**: Evita textos hardcoded e melhora a internacionalização
- **Automação**: Integração com CI/CD para validação contínua

## 🤝 Contribuindo

Ao adicionar novas funcionalidades:

1. Use sempre chaves de tradução em vez de texto hardcoded
2. Execute `npm run i18n:validate` antes de fazer commit
3. Adicione traduções para todos os idiomas suportados
4. Siga os padrões de nomenclatura estabelecidos
5. Documente novas chaves quando necessário