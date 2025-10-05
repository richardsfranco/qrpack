# Lazy Loading de Traduções

Este documento explica como usar o sistema de lazy loading de traduções implementado na aplicação.

## Visão Geral

O lazy loading de traduções permite carregar arquivos de tradução sob demanda, melhorando a performance inicial da aplicação ao carregar apenas as traduções necessárias.

## Configuração

### 1. Configuração Básica

A configuração está em `src/i18n/lazy-config.ts` e usa o `i18next-http-backend` para carregar traduções via HTTP.

### 2. Estrutura de Arquivos

```
public/
└── locales/
    ├── en/
    │   ├── common.json
    │   ├── productForm.json
    │   └── ...
    ├── es/
    │   ├── common.json
    │   ├── productForm.json
    │   └── ...
    └── pt/
        ├── common.json
        ├── productForm.json
        └── ...
```

## Como Usar

### 1. Provider Principal

Envolva sua aplicação com o `I18nLazyProvider`:

```tsx
import { I18nLazyProvider } from './providers/I18nLazyProvider'

function App() {
  return (
    <I18nLazyProvider>
      <YourAppContent />
    </I18nLazyProvider>
  )
}
```

### 2. Hook de Lazy Loading

Use o hook `useI18nLazy` para carregar traduções sob demanda:

```tsx
import { useI18nLazy } from '../providers/I18nLazyProvider'

function MyComponent() {
  const { loadNamespace, preloadLanguage, isLoading } = useI18nLazy()

  const handleLoadProductForm = async () => {
    await loadNamespace('productForm')
  }

  const handlePreloadSpanish = async () => {
    await preloadLanguage('es')
  }

  return (
    <div>
      <button onClick={handleLoadProductForm}>
        Carregar Product Form
      </button>
      <button onClick={handlePreloadSpanish}>
        Pré-carregar Espanhol
      </button>
      {isLoading && <p>Carregando...</p>}
    </div>
  )
}
```

### 3. Hook Personalizado

Use o hook `useI18nLazyLoading` diretamente para mais controle:

```tsx
import { useI18nLazyLoading } from '../hooks/useI18nLazyLoading'

function MyComponent() {
  const { loadNamespace, isLoading, error } = useI18nLazyLoading({
    namespaces: ['productForm', 'login'],
    preloadLanguages: ['en', 'pt']
  })

  // Seu código aqui
}
```

## Estratégias de Carregamento

### 1. Pré-carregamento

- **Idioma padrão**: O inglês é pré-carregado automaticamente
- **Namespaces críticos**: O namespace 'common' é sempre carregado
- **Idiomas adicionais**: Podem ser pré-carregados conforme necessário

### 2. Carregamento sob Demanda

- **Por rota**: Carregue namespaces específicos quando o usuário navegar para uma página
- **Por ação**: Carregue traduções quando o usuário executar uma ação específica
- **Por idioma**: Carregue idiomas quando o usuário alterar a configuração

### 3. Cache

- **LocalStorage**: As traduções são automaticamente cacheadas no localStorage
- **Memória**: As traduções carregadas ficam em memória durante a sessão
- **HTTP Cache**: O navegador pode cachear as requisições HTTP

## Benefícios

### 1. Performance

- **Bundle menor**: Apenas as traduções necessárias são incluídas no bundle inicial
- **Carregamento mais rápido**: A aplicação inicia mais rapidamente
- **Uso eficiente de memória**: Apenas as traduções em uso ficam na memória

### 2. Escalabilidade

- **Suporte a muitos idiomas**: Adicionar novos idiomas não afeta o bundle inicial
- **Namespaces modulares**: Cada funcionalidade pode ter suas próprias traduções
- **Carregamento progressivo**: As traduções são carregadas conforme necessário

### 3. Experiência do Usuário

- **Suspense**: Interface de carregamento elegante durante o carregamento
- **Fallbacks**: Traduções de fallback são exibidas se o carregamento falhar
- **Transparente**: O usuário não percebe o carregamento após o cache

## Exemplo Completo

Veja o componente `LazyLoadingExample` em `src/components/examples/LazyLoadingExample.tsx` para um exemplo completo de como usar todas as funcionalidades.

## Migração

Para migrar da configuração atual para lazy loading:

1. Substitua a importação do i18n:
   ```tsx
   // Antes
   import '../i18n'
   
   // Depois
   import { I18nLazyProvider } from './providers/I18nLazyProvider'
   ```

2. Envolva sua aplicação com o provider:
   ```tsx
   <I18nLazyProvider>
     <App />
   </I18nLazyProvider>
   ```

3. Use os hooks para carregar traduções conforme necessário.

## Considerações

- **Primeira carga**: A primeira vez que um namespace é carregado pode haver um pequeno delay
- **Conexão**: Requer conexão com a internet para carregar novas traduções
- **Cache**: As traduções são cacheadas, então carregamentos subsequentes são instantâneos
- **Fallback**: Sempre tenha traduções de fallback para casos de erro de carregamento