# Guia de Uso do LocalizedText

## Visão Geral

O `LocalizedText` é um tipo personalizado usado para suportar múltiplos idiomas na aplicação. Este guia fornece diretrizes sobre como usar corretamente este tipo para evitar erros de renderização e manter a consistência do código.

## Estrutura do LocalizedText

```typescript
interface LocalizedText {
  pt: string;  // Português
  en: string;  // Inglês
  es: string;  // Espanhol
}
```

## ❌ Uso Incorreto

### Nunca renderize LocalizedText diretamente

```tsx
// ❌ ERRO: Isso causará erro "Objects are not valid as a React child"
function ProductCard({ product }: { product: Product }) {
  return (
    <div>
      <h1>{product.name}</h1> {/* ERRO! */}
      <p>{product.description}</p> {/* ERRO! */}
    </div>
  );
}
```

### Nunca acesse propriedades diretamente sem verificação

```tsx
// ❌ ERRO: Pode causar erros se o idioma não existir
function ProductCard({ product }: { product: Product }) {
  return (
    <div>
      <h1>{product.name.pt}</h1> {/* Não recomendado */}
    </div>
  );
}
```

## ✅ Uso Correto

### 1. Use o Hook useLocalizedText

```tsx
import { useLocalizedText } from '@/hooks/useLocalizedText';

function ProductCard({ product }: { product: Product }) {
  const { getLocalizedText } = useLocalizedText();
  
  return (
    <div>
      <h1>{getLocalizedText(product.name)}</h1>
      <p>{getLocalizedText(product.description)}</p>
    </div>
  );
}
```

### 2. Para Formulários, use MultiLanguageInput

```tsx
import { MultiLanguageInput } from '@/components/ui/multi-language-input';

function ProductForm({ formData, setFormData }: FormProps) {
  return (
    <form>
      <MultiLanguageInput
        label="Nome do Produto"
        value={formData.name}
        onChange={(value) => setFormData({ ...formData, name: value })}
        placeholder={{
          pt: "Nome em português",
          en: "Name in English",
          es: "Nombre en español"
        }}
      />
    </form>
  );
}
```

### 3. Para Validação, use as funções utilitárias

```tsx
import { validateLocalizedTextForm } from '@/lib/localizedTextValidation';

function validateForm(formData: any) {
  const errors: string[] = [];
  
  // Valida campos LocalizedText
  errors.push(...validateLocalizedTextForm(formData, 'name'));
  errors.push(...validateLocalizedTextForm(formData, 'description'));
  
  return errors;
}
```

## Funções Disponíveis no useLocalizedText

### getLocalizedText(localizedText, fallbackLanguage?)
Extrai o texto no idioma atual ou usa um idioma de fallback.

```tsx
const { getLocalizedText } = useLocalizedText();

// Usa o idioma atual
const text = getLocalizedText(product.name);

// Usa inglês como fallback se o idioma atual não estiver disponível
const textWithFallback = getLocalizedText(product.name, 'en');
```

### isLocalizedText(value)
Verifica se um valor é um objeto LocalizedText válido.

```tsx
const { isLocalizedText } = useLocalizedText();

if (isLocalizedText(someValue)) {
  const text = getLocalizedText(someValue);
}
```

### createEmptyLocalizedText()
Cria um objeto LocalizedText vazio.

```tsx
const { createEmptyLocalizedText } = useLocalizedText();

const [formData, setFormData] = useState({
  name: createEmptyLocalizedText(),
  description: createEmptyLocalizedText()
});
```

### createLocalizedText(text)
Cria um objeto LocalizedText com o mesmo texto em todos os idiomas.

```tsx
const { createLocalizedText } = useLocalizedText();

const defaultName = createLocalizedText("Produto Padrão");
```

### updateLocalizedText(current, language, newText)
Atualiza um idioma específico em um objeto LocalizedText.

```tsx
const { updateLocalizedText } = useLocalizedText();

const updatedName = updateLocalizedText(product.name, 'pt', 'Novo Nome');
```

### hasLocalizedContent(localizedText)
Verifica se um LocalizedText tem conteúdo em pelo menos um idioma.

```tsx
const { hasLocalizedContent } = useLocalizedText();

if (hasLocalizedContent(product.description)) {
  // Renderiza a descrição
}
```

## Validação em Desenvolvimento

### Error Handler Automático
O sistema detecta automaticamente renderizações diretas de LocalizedText e mostra erros detalhados no console:

```
🚨 LocalizedText Error Detected!
You are trying to render a LocalizedText object directly.
Solution: Use useLocalizedText().getLocalizedText(yourObject) to extract the text.
```

### Hook de Validação Manual
Para validação manual em componentes:

```tsx
import { useLocalizedTextValidation } from '@/lib/localizedTextValidation';

function MyComponent({ data }: Props) {
  const { validateRender } = useLocalizedTextValidation();
  
  // Valida antes de renderizar
  validateRender(data.name, 'MyComponent');
  
  return <div>{/* ... */}</div>;
}
```

### Decorator para Componentes
Para validação automática de props:

```tsx
import { withLocalizedTextValidation } from '@/lib/localizedTextValidation';

const MyComponent = withLocalizedTextValidation(
  function MyComponent({ product }: Props) {
    // Componente será automaticamente validado
    return <div>{/* ... */}</div>;
  },
  'MyComponent'
);
```

## Padrões Recomendados

### 1. Sempre use o hook useLocalizedText
- Nunca acesse propriedades de LocalizedText diretamente
- Use sempre `getLocalizedText()` para extrair texto

### 2. Validação de formulários
- Use `validateLocalizedTextForm()` para validar campos obrigatórios
- Garanta que pelo menos o português esteja preenchido

### 3. Componentes reutilizáveis
- Use `MultiLanguageInput` para todos os campos de texto multilíngue
- Crie componentes que aceitem LocalizedText e façam a conversão internamente

### 4. Tratamento de erros
- Sempre forneça fallbacks para textos não encontrados
- Use `hasLocalizedContent()` antes de renderizar conteúdo opcional

## Exemplos Completos

### Componente de Produto
```tsx
import { useLocalizedText } from '@/hooks/useLocalizedText';
import { Product } from '@/types/product';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { getLocalizedText, hasLocalizedContent } = useLocalizedText();
  
  return (
    <div className="product-card">
      <h2>{getLocalizedText(product.name)}</h2>
      
      {hasLocalizedContent(product.description) && (
        <p>{getLocalizedText(product.description)}</p>
      )}
      
      <div className="manufacturer">
        <strong>Fabricante:</strong> {getLocalizedText(product.manufacturer.name)}
      </div>
      
      {hasLocalizedContent(product.manufacturer.address) && (
        <div className="address">
          <strong>Endereço:</strong> {getLocalizedText(product.manufacturer.address)}
        </div>
      )}
    </div>
  );
}
```

### Formulário de Produto
```tsx
import { useState } from 'react';
import { useLocalizedText } from '@/hooks/useLocalizedText';
import { MultiLanguageInput } from '@/components/ui/multi-language-input';
import { validateLocalizedTextForm } from '@/lib/localizedTextValidation';

export function ProductForm() {
  const { createEmptyLocalizedText } = useLocalizedText();
  
  const [formData, setFormData] = useState({
    name: createEmptyLocalizedText(),
    description: createEmptyLocalizedText(),
    manufacturer: {
      name: createEmptyLocalizedText(),
      address: createEmptyLocalizedText(),
      website: createEmptyLocalizedText()
    }
  });
  
  const validateForm = () => {
    const errors: string[] = [];
    errors.push(...validateLocalizedTextForm(formData, 'name'));
    errors.push(...validateLocalizedTextForm(formData, 'description'));
    errors.push(...validateLocalizedTextForm(formData.manufacturer, 'name'));
    return errors;
  };
  
  return (
    <form>
      <MultiLanguageInput
        label="Nome do Produto"
        value={formData.name}
        onChange={(value) => setFormData({ ...formData, name: value })}
        required
      />
      
      <MultiLanguageInput
        label="Descrição"
        value={formData.description}
        onChange={(value) => setFormData({ ...formData, description: value })}
        multiline
      />
      
      <MultiLanguageInput
        label="Nome do Fabricante"
        value={formData.manufacturer.name}
        onChange={(value) => setFormData({
          ...formData,
          manufacturer: { ...formData.manufacturer, name: value }
        })}
        required
      />
    </form>
  );
}
```

## Troubleshooting

### Erro: "Objects are not valid as a React child"
**Causa:** Tentativa de renderizar LocalizedText diretamente
**Solução:** Use `getLocalizedText()` para extrair o texto

### Erro: "Cannot read property 'pt' of undefined"
**Causa:** LocalizedText é undefined ou null
**Solução:** Verifique se o objeto existe antes de usar `getLocalizedText()`

### Texto não aparece no idioma correto
**Causa:** Idioma atual não está definido ou LocalizedText não tem o texto nesse idioma
**Solução:** Use fallback language em `getLocalizedText(localizedText, 'en')`

## Checklist de Desenvolvimento

- [ ] Usar `useLocalizedText()` para extrair texto
- [ ] Usar `MultiLanguageInput` para formulários
- [ ] Validar campos LocalizedText obrigatórios
- [ ] Verificar se há conteúdo antes de renderizar campos opcionais
- [ ] Testar com diferentes idiomas
- [ ] Verificar console para warnings de validação
- [ ] Fornecer fallbacks apropriados

## Contribuindo

Ao adicionar novos campos LocalizedText:

1. Atualize os tipos em `@/types/product.ts`
2. Use `MultiLanguageInput` nos formulários
3. Adicione validação apropriada
4. Teste com todos os idiomas suportados
5. Documente o novo campo se necessário

---

Para dúvidas ou sugestões sobre este guia, consulte a equipe de desenvolvimento.