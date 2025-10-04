# qrPack - Sistema de Gestão de Embalagens Digitais

## 📋 Índice

1. [Visão Geral](#-visão-geral)
2. [Especificações Objetivas](#-especificações-objetivas)
3. [Especificações Técnicas](#-especificações-técnicas)
4. [Arquitetura do Sistema](#-arquitetura-do-sistema)
5. [Instalação e Configuração](#-instalação-e-configuração)
6. [Estrutura do Projeto](#-estrutura-do-projeto)
7. [Funcionalidades](#-funcionalidades)
8. [Modelos de Dados](#-modelos-de-dados)
9. [API e Rotas](#-api-e-rotas)
10. [Internacionalização](#-internacionalização)
11. [Deployment](#-deployment)
12. [Contribuição](#-contribuição)

---

## 🎯 Visão Geral

O **qrPack** é uma plataforma SaaS (Software as a Service) que permite empresas criarem embalagens digitais inteligentes para seus produtos através de QR Codes. O sistema transforma embalagens físicas tradicionais em experiências digitais interativas e multilíngues.

### Problema que Resolve
- **Legislação complexa:** Empresas precisam incluir muitas informações nas embalagens
- **Limitação de espaço:** Embalagens físicas têm espaço limitado
- **Mercado global:** Necessidade de informações em múltiplos idiomas
- **Engajamento:** Falta de interação entre produto e consumidor

### Solução Proposta
- QR Codes que levam a páginas web com informações completas
- Sistema multilíngue automático (PT/EN/ES)
- Interface responsiva e otimizada para mobile
- Gestão centralizada de informações de produtos

---

## 🎯 Especificações Objetivas

### Objetivos Principais
1. **Democratizar embalagens inteligentes** para empresas de todos os tamanhos
2. **Simplificar conformidade legal** com informações obrigatórias
3. **Melhorar engajamento** entre marca e consumidor
4. **Facilitar expansão internacional** com suporte multilíngue
5. **Reduzir custos** de impressão e atualizações de embalagens

### Público-Alvo
- **Empresas de alimentos** (conformidade ANVISA/ FDA)
- **Fabricantes de produtos complexos** (instruções detalhadas)
- **Empresas com presença internacional**
- **Startups** que precisam de solução rápida e escalável
- **Grandes corporações** que querem modernizar embalagens

### Métricas de Sucesso
- **Adoção:** Número de empresas cadastradas
- **Uso:** QR Codes escaneados por mês
- **Engajamento:** Tempo médio na página pública
- **Retenção:** Empresas que renovam planos
- **Satisfação:** NPS (Net Promoter Score) dos usuários

---

## 🛠️ Especificações Técnicas

### Stack Tecnológica

#### Frontend
- **React 18.3.1** - Framework principal
- **TypeScript 5.8.3** - Tipagem estática
- **Vite 5.4.19** - Build tool e dev server
- **React Router DOM 6.30.1** - Roteamento SPA

#### UI/UX
- **shadcn/ui** - Sistema de componentes
- **Radix UI** - Componentes primitivos acessíveis
- **Tailwind CSS 3.4.17** - Framework CSS
- **Framer Motion 12.23.22** - Animações
- **Lucide React 0.544.0** - Ícones

#### Funcionalidades
- **React Hook Form 7.61.1** - Gerenciamento de formulários
- **Zod 3.25.76** - Validação de schemas
- **TanStack Query 5.83.0** - Gerenciamento de estado servidor
- **qrcode.react 4.2.0** - Geração de QR Codes

#### Internacionalização
- **i18next 25.5.2** - Framework de i18n
- **react-i18next 15.7.3** - Integração React
- **i18next-browser-languagedetector 8.2.0** - Detecção automática

#### Notificações e Feedback
- **Sonner 1.7.4** - Sistema de toast
- **@tanstack/react-query** - Cache e sincronização

### Requisitos do Sistema

#### Mínimos
- **Node.js:** 18.x ou superior
- **NPM:** 8.x ou superior
- **Navegador:** Chrome 90+, Firefox 88+, Safari 14+
- **RAM:** 4GB mínimo
- **Espaço:** 2GB livres

#### Recomendados
- **Node.js:** 20.x LTS
- **NPM:** 10.x
- **RAM:** 8GB ou superior
- **CPU:** 4 cores ou superior

---

## 🏗️ Arquitetura do Sistema

### Arquitetura Geral
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │   Database      │
│   (React SPA)   │◄──►│   (Future)      │◄──►│   (Future)      │
│                 │    │                 │    │                 │
│ • Auth          │    │ • REST API      │    │ • Users         │
│ • Dashboard     │    │ • File Storage  │    │ • Products      │
│ • Product Mgmt  │    │ • QR Generation │    │ • Companies     │
│ • Public Pages  │    │ • i18n Support  │    │ • Analytics     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Fluxo de Dados
1. **Autenticação** → Login/Register → JWT Token
2. **Gestão** → CRUD Products → Local State + Future API
3. **QR Generation** → Product ID → Public URL
4. **Public Access** → QR Scan → Public Page → i18n Content

### Padrões Utilizados
- **Component-Based Architecture** - Componentes reutilizáveis
- **Custom Hooks** - Lógica reutilizável
- **Context API** - Estado global
- **Route-Based Code Splitting** - Performance
- **Progressive Web App** - Experiência mobile

---

## 🚀 Instalação e Configuração

### Pré-requisitos
```bash
# Verificar versões
node --version  # >= 18.x
npm --version   # >= 8.x
```

### Instalação
```bash
# 1. Clone o repositório
git clone <repository-url>
cd packaging-story

# 2. Instalar dependências
npm install

# 3. Configurar variáveis de ambiente
cp .env.example .env.local
# Editar .env.local com suas configurações

# 4. Iniciar servidor de desenvolvimento
npm run dev

# 5. Acessar aplicação
# http://localhost:8080
```

### Scripts Disponíveis
```bash
npm run dev          # Servidor de desenvolvimento
npm run build        # Build de produção
npm run build:dev    # Build de desenvolvimento
npm run preview      # Preview do build
npm run lint         # Linter ESLint
```

### Configuração do Ambiente
```bash
# .env.local
VITE_APP_NAME=qrPack
VITE_APP_VERSION=1.0.0
VITE_API_URL=http://localhost:3000/api
VITE_QR_BASE_URL=https://your-domain.com/product
```

---

## 📁 Estrutura do Projeto

```
packaging-story/
├── public/                 # Arquivos estáticos
│   ├── favicon.ico
│   ├── placeholder.svg
│   └── robots.txt
├── src/
│   ├── components/         # Componentes reutilizáveis
│   │   ├── layout/        # Layout da aplicação
│   │   │   └── AppLayout.tsx
│   │   ├── product/       # Componentes de produto
│   │   │   ├── ImageUpload.tsx
│   │   │   ├── MultiLanguageImageUpload.tsx
│   │   │   └── MultiLanguageInput.tsx
│   │   └── ui/            # Componentes UI (shadcn)
│   ├── hooks/             # Custom hooks
│   │   ├── use-mobile.tsx
│   │   └── use-toast.ts
│   ├── i18n/              # Internacionalização
│   │   ├── index.ts
│   │   └── translations.ts
│   ├── lib/               # Utilitários
│   │   └── utils.ts
│   ├── pages/             # Páginas da aplicação
│   │   ├── CompanySetup.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Index.tsx
│   │   ├── Login.tsx
│   │   ├── NotFound.tsx
│   │   ├── ProductForm.tsx
│   │   ├── ProductList.tsx
│   │   ├── PublicProduct.tsx
│   │   └── Register.tsx
│   ├── types/             # Definições TypeScript
│   │   ├── company.ts
│   │   └── product.ts
│   ├── App.tsx            # Componente principal
│   ├── App.css            # Estilos globais
│   ├── index.css          # Estilos base
│   ├── main.tsx           # Entry point
│   └── vite-env.d.ts      # Tipos Vite
├── components.json         # Configuração shadcn
├── eslint.config.js       # Configuração ESLint
├── index.html             # Template HTML
├── package.json           # Dependências e scripts
├── postcss.config.js      # Configuração PostCSS
├── tailwind.config.ts     # Configuração Tailwind
├── tsconfig.json          # Configuração TypeScript
├── tsconfig.app.json      # Configuração TS App
├── tsconfig.node.json     # Configuração TS Node
└── vite.config.ts         # Configuração Vite
```

---

## ⚡ Funcionalidades

### 🔐 Autenticação e Autorização
- **Login/Register** - Sistema de autenticação
- **Company Setup** - Configuração inicial da empresa
- **Plan Management** - Gestão de planos (Starter, Basic, Pro, Enterprise)

### 📊 Dashboard
- **Estatísticas** - Produtos cadastrados, QR codes gerados, visualizações
- **Produtos Recentes** - Lista dos últimos produtos cadastrados
- **Ações Rápidas** - Criar novo produto, acessar relatórios

### 📦 Gestão de Produtos
- **CRUD Completo** - Criar, ler, atualizar, deletar produtos
- **Upload de Imagens** - Imagens de produto, receita, advertências
- **Categorização** - Sistema de categorias personalizáveis
- **Validação** - Schemas Zod para validação de dados

### 🌍 Sistema Multilíngue
- **3 Idiomas** - Português, Inglês, Espanhol
- **Detecção Automática** - Baseada no navegador do usuário
- **Tradução Completa** - Interface e conteúdo dos produtos
- **Seletor de Idioma** - Mudança manual de idioma

### 📱 QR Code e Página Pública
- **Geração Automática** - QR codes únicos por produto
- **Download** - Exportação em PNG/SVG
- **Página Responsiva** - Otimizada para mobile
- **Compartilhamento** - Web Share API + fallback
- **SEO Friendly** - Meta tags e estrutura otimizada

### 🎨 Interface e UX
- **Design System** - Componentes consistentes (shadcn/ui)
- **Responsivo** - Mobile-first approach
- **Animações** - Micro-interações com Framer Motion
- **Acessibilidade** - Componentes Radix UI
- **Dark Mode** - Suporte a tema escuro (preparado)

---

## 📊 Modelos de Dados

### Product Interface
```typescript
interface Product {
  id: string;
  name: LocalizedText;           // PT/EN/ES
  category: string;
  productImage?: string;
  netWeight: LocalizedText;
  nutritionalInfo: LocalizedText;
  ingredients: LocalizedText;
  allergens: LocalizedText;
  warningText: LocalizedText;
  warningImage?: string;
  recipe?: Recipe;
  assemblySteps: AssemblyStep[];
  manufacturerName: LocalizedText;
  manufacturerAddress: LocalizedText;
  manufacturerWebsite: LocalizedText;
  qrCode?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface LocalizedText {
  pt: string;
  en: string;
  es: string;
}

interface Recipe {
  title: LocalizedText;
  ingredients: LocalizedText;
  instructions: LocalizedText;
  image?: string;
}

interface AssemblyStep {
  id: string;
  text: LocalizedText;
  image?: string;
}
```

### Company Interface
```typescript
interface Company {
  id: string;
  name: string;
  taxId: string;                // CNPJ/CPF/EIN
  primaryLanguage: 'pt' | 'en' | 'es';
  
  // Endereço
  zipCode: string;
  street: string;
  number: string;
  complement?: string;
  city: string;
  state: string;
  country: string;
  
  // Contatos
  contactEmail: string;
  supportEmail?: string;
  website?: string;
  
  // Redes Sociais
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  twitter?: string;
  
  // Plano
  plan: 'starter' | 'basic' | 'pro' | 'enterprise';
  
  createdAt?: string;
  updatedAt?: string;
}
```

---

## 🛣️ API e Rotas

### Rotas da Aplicação
```typescript
// Autenticação
/ → Login
/register → Registro
/company-setup → Configuração da empresa

// Dashboard e Gestão
/dashboard → Painel principal
/products → Lista de produtos
/products/new → Novo produto
/products/:id/edit → Editar produto

// Página Pública
/product/:id → Visualização pública (via QR Code)
```

### Futuras APIs (Backend)
```typescript
// Autenticação
POST /api/auth/login
POST /api/auth/register
POST /api/auth/refresh

// Empresas
GET /api/companies/:id
PUT /api/companies/:id
GET /api/companies/:id/stats

// Produtos
GET /api/products
POST /api/products
GET /api/products/:id
PUT /api/products/:id
DELETE /api/products/:id
POST /api/products/:id/qr-code

// Público
GET /api/public/products/:id
GET /api/public/products/:id/analytics
```

---

## 🌐 Internacionalização

### Idiomas Suportados
- **Português (pt)** - Idioma padrão
- **Inglês (en)** - Mercado internacional
- **Espanhol (es)** - Mercado latino-americano

### Estrutura de Traduções
```typescript
// src/i18n/translations.ts
export const translations = {
  pt: { translation: { ... } },
  en: { translation: { ... } },
  es: { translation: { ... } }
};
```

### Detecção Automática
```typescript
// Detecta idioma do navegador
const browserLang = navigator.language.substring(0, 2);
if (['pt', 'en', 'es'].includes(browserLang)) {
  i18n.changeLanguage(browserLang);
}
```

### Seções Traduzidas
- ✅ Interface de usuário
- ✅ Formulários de produto
- ✅ Mensagens de sistema
- ✅ Conteúdo de produtos
- ✅ Receitas e instruções
- ✅ Dados do fabricante

---

## 🚀 Deployment

### Build de Produção
```bash
# Build otimizado
npm run build

# Preview do build
npm run preview
```

### Variáveis de Ambiente
```bash
# Produção
VITE_APP_NAME=qrPack
VITE_API_URL=https://api.qrpack.com
VITE_QR_BASE_URL=https://qrpack.com/product
VITE_CDN_URL=https://cdn.qrpack.com
```

### Estratégias de Deploy
1. **Static Hosting** - Vercel, Netlify, GitHub Pages
2. **CDN** - CloudFlare, AWS CloudFront
3. **Container** - Docker + Kubernetes
4. **Serverless** - AWS Lambda, Vercel Functions

### Performance
- **Code Splitting** - Lazy loading de rotas
- **Image Optimization** - WebP, lazy loading
- **Caching** - Service Worker (PWA)
- **Bundle Size** - Tree shaking, minification

---

## 🤝 Contribuição

### Setup de Desenvolvimento
```bash
# 1. Fork do repositório
# 2. Clone local
git clone https://github.com/your-username/packaging-story.git
cd packaging-story

# 3. Instalar dependências
npm install

# 4. Criar branch
git checkout -b feature/nova-funcionalidade

# 5. Desenvolver e testar
npm run dev
npm run lint

# 6. Commit e push
git commit -m "feat: adiciona nova funcionalidade"
git push origin feature/nova-funcionalidade

# 7. Pull Request
```

### Padrões de Código
- **ESLint** - Linting automático
- **Prettier** - Formatação de código
- **Conventional Commits** - Padrão de commits
- **TypeScript** - Tipagem obrigatória

### Estrutura de Commits
```
feat: nova funcionalidade
fix: correção de bug
docs: documentação
style: formatação
refactor: refatoração
test: testes
chore: manutenção
```

---

## 📈 Roadmap

### Fase 1 - MVP (Atual)
- ✅ Interface básica
- ✅ Gestão de produtos
- ✅ Sistema multilíngue
- ✅ QR Code generation
- ✅ Página pública

### Fase 2 - Backend (Próxima)
- 🔄 API REST completa
- 🔄 Banco de dados
- 🔄 Autenticação JWT
- 🔄 Upload de arquivos
- 🔄 Analytics básico

### Fase 3 - Recursos Avançados
- 📋 PWA (Progressive Web App)
- 📋 Notificações push
- 📋 Integração com redes sociais
- 📋 Relatórios avançados
- 📋 API de integração

### Fase 4 - Escala
- 📋 Multi-tenant
- 📋 White-label
- 📋 Marketplace de templates
- 📋 Integração com ERPs
- 📋 IA para sugestões

---

## 📞 Suporte

### Documentação
- **README.md** - Guia de início rápido
- **DOCUMENTATION.md** - Especificações completas
- **API.md** - Documentação da API (futura)

### Comunidade
- **GitHub Issues** - Bugs e feature requests
- **Discord/Slack** - Comunidade de desenvolvedores
- **Email** - Suporte técnico

### Status
- **Versão Atual:** 1.0.0-beta
- **Última Atualização:** Janeiro 2024
- **Próxima Release:** Q2 2024

---

**qrPack** - Transformando embalagens em experiências digitais inteligentes.

*Documentação atualizada em: Janeiro 2024*
