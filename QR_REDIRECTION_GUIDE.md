# 🔄 Guia de Redirecionamento de QR Codes

## 📋 Visão Geral

Este guia explica como alterar o endereço dos QR codes quando você muda o domínio do seu site, sem precisar recriar os códigos.

## 🚨 Cenário: Mudança de Domínio

**Situação:** Seu site mudou de `https://meusite.com` para `https://novosite.com`

**Problema:** Os QR codes existentes ainda apontam para o site antigo

**Solução:** Configurar a nova URL base

## ⚙️ Como Alterar a URL dos QR Codes

### 1. Abrir o arquivo `.env`

Localize o arquivo `.env` na raiz do projeto.

### 2. Configurar a nova URL

Encontre a linha:
```env
VITE_QR_BASE_URL=
```

E altere para sua nova URL:
```env
VITE_QR_BASE_URL=https://novosite.com
```

### 3. Reiniciar o servidor

```bash
# Parar o servidor (Ctrl+C)
# Iniciar novamente
npm run dev
```

## 📝 Exemplos Práticos

### Exemplo 1: Mudança de Domínio
```env
# ANTES
VITE_QR_BASE_URL=

# DEPOIS
VITE_QR_BASE_URL=https://meunovodominio.com
```

### Exemplo 2: Subdomínio Dedicado
```env
# Para usar um subdomínio específico para QR codes
VITE_QR_BASE_URL=https://qr.meusite.com
```

### Exemplo 3: CDN ou Proxy
```env
# Para usar um CDN
VITE_QR_BASE_URL=https://cdn.meusite.com
```

### Exemplo 4: Voltar ao Padrão
```env
# Para voltar a usar o domínio atual automaticamente
VITE_QR_BASE_URL=
```

## 🔍 Como Verificar se Funcionou

1. **Gere um novo QR code** no sistema
2. **Escaneie o código** com seu celular
3. **Verifique se abre** a nova URL configurada

## ⚠️ Importante

- **QR codes já criados:** Continuarão funcionando com a nova URL
- **Não precisa recriar:** Os códigos existentes se adaptam automaticamente
- **Backup:** Sempre faça backup do arquivo `.env` antes de alterar

## 🚀 Vantagens desta Solução

✅ **Flexibilidade Total:** Mude a URL quantas vezes precisar  
✅ **Sem Retrabalho:** QR codes existentes continuam funcionando  
✅ **Configuração Simples:** Apenas uma linha no arquivo `.env`  
✅ **Reversível:** Pode voltar ao padrão a qualquer momento  

## 🆘 Solução de Problemas

### QR codes não estão funcionando após a mudança

1. **Verifique a URL:** Certifique-se que a nova URL está correta
2. **Reinicie o servidor:** `npm run dev`
3. **Teste a URL:** Acesse manualmente `https://suanova.url/product/123`
4. **Verifique o DNS:** Certifique-se que o novo domínio está funcionando

### Voltar ao comportamento anterior

```env
# Deixe vazio para usar o domínio atual automaticamente
VITE_QR_BASE_URL=
```

## 📞 Suporte

Se tiver problemas, verifique:
- A nova URL está acessível
- O servidor foi reiniciado após a mudança
- Não há erros no console do navegador