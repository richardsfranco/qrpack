# qrPack - Guia de Implementação do Backend

## 📋 Índice

1. [Visão Geral](#-visão-geral)
2. [Arquitetura e Stack Tecnológico](#-arquitetura-e-stack-tecnológico)
3. [Modelo de Dados e Schema do Banco](#-modelo-de-dados-e-schema-do-banco)
4. [Especificação da API](#-especificação-da-api)
5. [Guia de Implementação](#-guia-de-implementação)
6. [Configuração e Deploy](#-configuração-e-deploy)
7. [Segurança e Autenticação](#-segurança-e-autenticação)
8. [Monitoramento e Logs](#-monitoramento-e-logs)
9. [Testes](#-testes)
10. [Próximos Passos](#-próximos-passos)

---

## 🎯 Visão Geral

### Objetivo
Implementar um backend robusto e escalável para o sistema qrPack, que gerencia embalagens digitais com QR codes, suportando múltiplas empresas, produtos multilíngues e analytics em tempo real.

### Requisitos Funcionais
- **Autenticação e Autorização**: JWT com refresh tokens
- **Gestão de Empresas**: CRUD completo com planos e configurações
- **Gestão de Produtos**: CRUD multilíngue com upload de imagens
- **Geração de QR Codes**: Dinâmica com analytics
- **API Pública**: Acesso aos produtos via QR codes
- **Analytics**: Rastreamento de visualizações e interações
- **Upload de Arquivos**: Imagens com validação e otimização
- **Internacionalização**: Suporte a PT, EN, ES

### Requisitos Não Funcionais
- **Performance**: < 200ms para 95% das requisições
- **Escalabilidade**: Suporte a 10k+ empresas simultâneas
- **Disponibilidade**: 99.9% uptime
- **Segurança**: Criptografia end-to-end, validação rigorosa
- **Backup**: Backup automático diário com retenção de 30 dias

---

## 🏗️ Arquitetura e Stack Tecnológico

### Stack Recomendado

#### Backend Framework
- **Node.js 20+** com **TypeScript 5+**
- **Express.js 4.18+** ou **Fastify 4+** (recomendado para performance)
- **Prisma ORM 5+** para gestão do banco de dados

#### Banco de Dados
- **PostgreSQL 15+** (principal)
- **Redis 7+** (cache e sessões)
- **AWS S3** ou **Cloudinary** (armazenamento de arquivos)

#### Autenticação e Segurança
- **JWT** com **refresh tokens**
- **bcrypt** para hash de senhas
- **helmet** para headers de segurança
- **rate-limiting** com Redis

#### Monitoramento e Logs
- **Winston** para logging estruturado
- **Prometheus** + **Grafana** para métricas
- **Sentry** para error tracking

### Arquitetura de Pastas
```
backend/
├── src/
│   ├── controllers/          # Controladores da API
│   ├── services/            # Lógica de negócio
│   ├── repositories/        # Acesso aos dados
│   ├── models/              # Modelos Prisma
│   ├── middleware/          # Middlewares customizados
│   ├── routes/              # Definição das rotas
│   ├── utils/               # Utilitários
│   ├── config/              # Configurações
│   ├── types/               # Tipos TypeScript
│   └── tests/               # Testes
├── prisma/
│   ├── schema.prisma        # Schema do banco
│   ├── migrations/          # Migrações
│   └── seeds/               # Seeds de dados
├── docker/                  # Configurações Docker
├── docs/                    # Documentação da API
└── scripts/                 # Scripts de deploy e manutenção
```

---

## 🗄️ Modelo de Dados e Schema do Banco

### Entidades Principais

#### 1. Users (Usuários)
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role user_role DEFAULT 'user',
    email_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    last_login TIMESTAMP,
    is_active BOOLEAN DEFAULT true
);

CREATE TYPE user_role AS ENUM ('user', 'admin', 'super_admin');
```

#### 2. Companies (Empresas)
```sql
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    tax_id VARCHAR(50) UNIQUE NOT NULL,
    primary_language language_code DEFAULT 'pt',
    
    -- Endereço
    zip_code VARCHAR(20),
    street VARCHAR(255),
    number VARCHAR(50),
    complement VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100),
    
    -- Contatos
    contact_email VARCHAR(255),
    support_email VARCHAR(255),
    website VARCHAR(255),
    
    -- Redes Sociais
    facebook VARCHAR(255),
    instagram VARCHAR(255),
    linkedin VARCHAR(255),
    twitter VARCHAR(255),
    
    -- Plano e Status
    plan company_plan DEFAULT 'starter',
    plan_expires_at TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TYPE language_code AS ENUM ('pt', 'en', 'es');
CREATE TYPE company_plan AS ENUM ('starter', 'basic', 'pro', 'enterprise');
```

#### 3. User_Companies (Relacionamento)
```sql
CREATE TABLE user_companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    role company_role DEFAULT 'member',
    created_at TIMESTAMP DEFAULT NOW(),
    
    UNIQUE(user_id, company_id)
);

CREATE TYPE company_role AS ENUM ('owner', 'admin', 'member');
```

#### 4. Products (Produtos)
```sql
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    category VARCHAR(100),
    gramature VARCHAR(50),
    product_image_url VARCHAR(500),
    description_image_url VARCHAR(500),
    warning_image_url VARCHAR(500),
    qr_code VARCHAR(255) UNIQUE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

#### 5. Product_Translations (Traduções)
```sql
CREATE TABLE product_translations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    language language_code NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    net_weight VARCHAR(100),
    nutritional_info TEXT,
    ingredients TEXT,
    allergens TEXT,
    warning_text TEXT,
    
    UNIQUE(product_id, language)
);
```

#### 6. Recipes (Receitas)
```sql
CREATE TABLE recipes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE recipe_translations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipe_id UUID REFERENCES recipes(id) ON DELETE CASCADE,
    language language_code NOT NULL,
    title VARCHAR(255),
    ingredients TEXT,
    instructions TEXT,
    
    UNIQUE(recipe_id, language)
);
```

#### 7. Assembly_Steps (Passos de Montagem)
```sql
CREATE TABLE assembly_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    step_order INTEGER NOT NULL,
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE assembly_step_translations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    step_id UUID REFERENCES assembly_steps(id) ON DELETE CASCADE,
    language language_code NOT NULL,
    text TEXT NOT NULL,
    
    UNIQUE(step_id, language)
);
```

#### 8. Manufacturers (Fabricantes)
```sql
CREATE TABLE manufacturers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    logo_url VARCHAR(500),
    tax_id VARCHAR(50),
    is_company_data BOOLEAN DEFAULT false,
    instagram VARCHAR(255),
    facebook VARCHAR(255),
    twitter VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE manufacturer_translations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    manufacturer_id UUID REFERENCES manufacturers(id) ON DELETE CASCADE,
    language language_code NOT NULL,
    name VARCHAR(255),
    address TEXT,
    website VARCHAR(255),
    
    UNIQUE(manufacturer_id, language)
);
```

#### 9. Analytics (Analytics)
```sql
CREATE TABLE product_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    ip_address INET,
    user_agent TEXT,
    country VARCHAR(2),
    city VARCHAR(100),
    referrer VARCHAR(500),
    viewed_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE qr_scans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    qr_code VARCHAR(255),
    ip_address INET,
    user_agent TEXT,
    country VARCHAR(2),
    city VARCHAR(100),
    scanned_at TIMESTAMP DEFAULT NOW()
);
```

### Índices Recomendados
```sql
-- Performance indexes
CREATE INDEX idx_products_company_id ON products(company_id);
CREATE INDEX idx_products_qr_code ON products(qr_code);
CREATE INDEX idx_product_translations_product_language ON product_translations(product_id, language);
CREATE INDEX idx_product_views_product_date ON product_views(product_id, viewed_at);
CREATE INDEX idx_qr_scans_product_date ON qr_scans(product_id, scanned_at);
CREATE INDEX idx_user_companies_user_id ON user_companies(user_id);
CREATE INDEX idx_user_companies_company_id ON user_companies(company_id);
```

---

## 🔌 Especificação da API

### Base URL
```
Desenvolvimento: http://localhost:3001/api/v1
Produção: https://api.qrpack.com/v1
```

### Autenticação
Todas as rotas protegidas requerem header:
```
Authorization: Bearer <jwt_token>
```

### 1. Autenticação

#### POST /auth/register
Registra novo usuário e empresa.

**Request:**
```json
{
  "user": {
    "name": "João Silva",
    "email": "joao@empresa.com",
    "password": "senha123"
  },
  "company": {
    "name": "Empresa LTDA",
    "taxId": "12.345.678/0001-90",
    "primaryLanguage": "pt",
    "contactEmail": "contato@empresa.com",
    "plan": "basic"
  }
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "name": "João Silva",
      "email": "joao@empresa.com"
    },
    "company": {
      "id": "uuid",
      "name": "Empresa LTDA"
    },
    "tokens": {
      "accessToken": "jwt_token",
      "refreshToken": "refresh_token"
    }
  }
}
```

#### POST /auth/login
Autentica usuário existente.

**Request:**
```json
{
  "email": "joao@empresa.com",
  "password": "senha123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "name": "João Silva",
      "email": "joao@empresa.com"
    },
    "companies": [
      {
        "id": "uuid",
        "name": "Empresa LTDA",
        "role": "owner"
      }
    ],
    "tokens": {
      "accessToken": "jwt_token",
      "refreshToken": "refresh_token"
    }
  }
}
```

#### POST /auth/refresh
Renova token de acesso.

**Request:**
```json
{
  "refreshToken": "refresh_token"
}
```

### 2. Empresas

#### GET /companies/:id
Obtém dados da empresa.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Empresa LTDA",
    "taxId": "12.345.678/0001-90",
    "primaryLanguage": "pt",
    "plan": "basic",
    "planExpiresAt": "2024-12-31T23:59:59Z",
    "contactEmail": "contato@empresa.com",
    "website": "https://empresa.com",
    "address": {
      "street": "Rua das Flores, 123",
      "city": "São Paulo",
      "state": "SP",
      "country": "BR"
    },
    "socialMedia": {
      "instagram": "@empresa",
      "facebook": "empresa"
    },
    "stats": {
      "totalProducts": 45,
      "totalViews": 1250,
      "totalScans": 890
    }
  }
}
```

#### PUT /companies/:id
Atualiza dados da empresa.

### 3. Produtos

#### GET /products
Lista produtos da empresa.

**Query Parameters:**
- `page`: Página (default: 1)
- `limit`: Itens por página (default: 20, max: 100)
- `category`: Filtro por categoria
- `search`: Busca por nome
- `language`: Idioma das traduções (default: pt)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": "uuid",
        "name": "Produto Exemplo",
        "category": "alimentos",
        "gramature": "500g",
        "productImage": "https://cdn.qrpack.com/products/uuid.jpg",
        "qrCode": "QR123456",
        "isActive": true,
        "createdAt": "2024-01-15T10:30:00Z",
        "stats": {
          "totalViews": 125,
          "totalScans": 89,
          "lastViewed": "2024-01-20T15:45:00Z"
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "totalPages": 3
    }
  }
}
```

#### POST /products
Cria novo produto.

**Request:**
```json
{
  "category": "alimentos",
  "gramature": "500g",
  "translations": {
    "pt": {
      "name": "Biscoito Integral",
      "description": "Delicioso biscoito integral",
      "netWeight": "500g",
      "ingredients": "Farinha integral, açúcar...",
      "allergens": "Contém glúten",
      "warningText": "Manter em local seco"
    },
    "en": {
      "name": "Whole Grain Cookie",
      "description": "Delicious whole grain cookie",
      "netWeight": "500g",
      "ingredients": "Whole flour, sugar...",
      "allergens": "Contains gluten",
      "warningText": "Keep in dry place"
    }
  },
  "manufacturer": {
    "isCompanyData": true,
    "translations": {
      "pt": {
        "name": "Empresa LTDA",
        "address": "Rua das Flores, 123",
        "website": "https://empresa.com"
      }
    }
  },
  "recipe": {
    "translations": {
      "pt": {
        "title": "Receita de Cookies",
        "ingredients": "2 xícaras de farinha...",
        "instructions": "1. Misture os ingredientes..."
      }
    }
  },
  "assemblySteps": [
    {
      "order": 1,
      "translations": {
        "pt": {
          "text": "Abra a embalagem cuidadosamente"
        }
      }
    }
  ]
}
```

#### GET /products/:id
Obtém produto específico.

#### PUT /products/:id
Atualiza produto.

#### DELETE /products/:id
Remove produto (soft delete).

#### POST /products/:id/qr-code
Gera novo QR code para o produto.

### 4. Upload de Arquivos

#### POST /upload/image
Faz upload de imagem.

**Request:** `multipart/form-data`
- `file`: Arquivo de imagem (JPG, PNG, WebP)
- `type`: Tipo da imagem (`product`, `description`, `warning`, `recipe`, `manufacturer`)
- `maxWidth`: Largura máxima (opcional)
- `maxHeight`: Altura máxima (opcional)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "url": "https://cdn.qrpack.com/images/uuid.jpg",
    "filename": "uuid.jpg",
    "size": 245760,
    "dimensions": {
      "width": 800,
      "height": 600
    }
  }
}
```

### 5. API Pública

#### GET /public/products/:qrCode
Obtém produto via QR code (sem autenticação).

**Query Parameters:**
- `lang`: Idioma preferido (pt, en, es)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Biscoito Integral",
    "description": "Delicioso biscoito integral",
    "category": "alimentos",
    "gramature": "500g",
    "productImage": "https://cdn.qrpack.com/products/uuid.jpg",
    "netWeight": "500g",
    "ingredients": "Farinha integral, açúcar...",
    "allergens": "Contém glúten",
    "warningText": "Manter em local seco",
    "warningImage": "https://cdn.qrpack.com/warnings/uuid.jpg",
    "manufacturer": {
      "name": "Empresa LTDA",
      "address": "Rua das Flores, 123",
      "website": "https://empresa.com",
      "logo": "https://cdn.qrpack.com/logos/uuid.jpg"
    },
    "recipe": {
      "title": "Receita de Cookies",
      "ingredients": "2 xícaras de farinha...",
      "instructions": "1. Misture os ingredientes...",
      "image": "https://cdn.qrpack.com/recipes/uuid.jpg"
    },
    "assemblySteps": [
      {
        "order": 1,
        "text": "Abra a embalagem cuidadosamente",
        "image": "https://cdn.qrpack.com/steps/uuid.jpg"
      }
    ]
  }
}
```

### 6. Analytics

#### GET /analytics/dashboard
Obtém dados do dashboard.

**Query Parameters:**
- `period`: Período (7d, 30d, 90d, 1y)
- `timezone`: Fuso horário (default: UTC)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalProducts": 45,
      "totalViews": 1250,
      "totalScans": 890,
      "averageViewsPerProduct": 27.8
    },
    "trends": {
      "viewsGrowth": 15.2,
      "scansGrowth": 8.7,
      "topCountries": [
        {"country": "BR", "views": 850},
        {"country": "US", "views": 200}
      ]
    },
    "charts": {
      "dailyViews": [
        {"date": "2024-01-15", "views": 45, "scans": 32},
        {"date": "2024-01-16", "views": 52, "scans": 38}
      ]
    }
  }
}
```

---

## 🚀 Guia de Implementação

### Fase 1: Configuração Inicial (Semana 1-2)

#### 1.1 Setup do Projeto
```bash
# Criar projeto
mkdir qrpack-backend
cd qrpack-backend
npm init -y

# Instalar dependências principais
npm install express typescript ts-node @types/node @types/express
npm install prisma @prisma/client
npm install jsonwebtoken bcryptjs
npm install helmet cors morgan compression
npm install winston multer sharp
npm install redis ioredis
npm install zod express-rate-limit

# Instalar dependências de desenvolvimento
npm install -D nodemon @types/jsonwebtoken @types/bcryptjs
npm install -D @types/multer @types/cors @types/morgan
npm install -D jest @types/jest supertest @types/supertest
npm install -D eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin
```

#### 1.2 Configuração do TypeScript
```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "baseUrl": "./src",
    "paths": {
      "@/*": ["./*"],
      "@/controllers/*": ["./controllers/*"],
      "@/services/*": ["./services/*"],
      "@/models/*": ["./models/*"],
      "@/utils/*": ["./utils/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

#### 1.3 Configuração do Prisma
```bash
# Inicializar Prisma
npx prisma init

# Configurar schema (ver seção de banco de dados)
# Executar primeira migração
npx prisma migrate dev --name init
```

### Fase 2: Estrutura Base (Semana 3-4)

#### 2.1 Configuração de Ambiente
```typescript
// src/config/env.ts
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(Number).default(3001),
  DATABASE_URL: z.string(),
  REDIS_URL: z.string(),
  JWT_SECRET: z.string(),
  JWT_REFRESH_SECRET: z.string(),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  AWS_S3_BUCKET: z.string().optional(),
  CLOUDINARY_URL: z.string().optional(),
});

export const env = envSchema.parse(process.env);
```

#### 2.2 Setup do Express
```typescript
// src/app.ts
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';

import { errorHandler } from '@/middleware/errorHandler';
import { authRoutes } from '@/routes/auth';
import { productRoutes } from '@/routes/products';
import { companyRoutes } from '@/routes/companies';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(compression());

// Logging
app.use(morgan('combined'));

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/companies', companyRoutes);

// Error handling
app.use(errorHandler);

export { app };
```

### Fase 3: Autenticação e Autorização (Semana 5-6)

#### 3.1 JWT Service
```typescript
// src/services/authService.ts
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { env } from '@/config/env';

export class AuthService {
  generateTokens(userId: string) {
    const accessToken = jwt.sign(
      { userId, type: 'access' },
      env.JWT_SECRET,
      { expiresIn: '15m' }
    );
    
    const refreshToken = jwt.sign(
      { userId, type: 'refresh' },
      env.JWT_REFRESH_SECRET,
      { expiresIn: '7d' }
    );
    
    return { accessToken, refreshToken };
  }
  
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }
  
  async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }
}
```

### Fase 4: CRUD de Produtos (Semana 7-8)

#### 4.1 Product Service
```typescript
// src/services/productService.ts
import { PrismaClient } from '@prisma/client';
import { CreateProductDto, UpdateProductDto } from '@/types/product';

export class ProductService {
  constructor(private prisma: PrismaClient) {}
  
  async createProduct(companyId: string, data: CreateProductDto) {
    return this.prisma.product.create({
      data: {
        companyId,
        category: data.category,
        gramature: data.gramature,
        qrCode: this.generateQRCode(),
        translations: {
          create: Object.entries(data.translations).map(([lang, translation]) => ({
            language: lang as any,
            ...translation
          }))
        }
      },
      include: {
        translations: true,
        manufacturer: {
          include: { translations: true }
        }
      }
    });
  }
  
  private generateQRCode(): string {
    return `QR${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
  }
}
```

### Fase 5: Upload de Arquivos (Semana 9)

#### 5.1 File Upload Service
```typescript
// src/services/uploadService.ts
import multer from 'multer';
import sharp from 'sharp';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

export class UploadService {
  private s3: S3Client;
  
  constructor() {
    this.s3 = new S3Client({
      region: 'us-east-1',
      credentials: {
        accessKeyId: env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: env.AWS_SECRET_ACCESS_KEY!
      }
    });
  }
  
  async uploadImage(file: Express.Multer.File, options: {
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
  } = {}): Promise<string> {
    // Otimizar imagem
    const optimizedBuffer = await sharp(file.buffer)
      .resize(options.maxWidth, options.maxHeight, { 
        fit: 'inside',
        withoutEnlargement: true 
      })
      .jpeg({ quality: options.quality || 85 })
      .toBuffer();
    
    // Upload para S3
    const key = `images/${Date.now()}-${file.originalname}`;
    await this.s3.send(new PutObjectCommand({
      Bucket: env.AWS_S3_BUCKET!,
      Key: key,
      Body: optimizedBuffer,
      ContentType: 'image/jpeg'
    }));
    
    return `https://${env.AWS_S3_BUCKET}.s3.amazonaws.com/${key}`;
  }
}
```

### Fase 6: Analytics e API Pública (Semana 10)

#### 6.1 Analytics Service
```typescript
// src/services/analyticsService.ts
export class AnalyticsService {
  constructor(private prisma: PrismaClient) {}
  
  async trackProductView(productId: string, metadata: {
    ipAddress: string;
    userAgent: string;
    country?: string;
    city?: string;
  }) {
    await this.prisma.productView.create({
      data: {
        productId,
        ...metadata,
        viewedAt: new Date()
      }
    });
  }
  
  async getProductAnalytics(productId: string, period: string) {
    const startDate = this.getStartDate(period);
    
    const [views, scans] = await Promise.all([
      this.prisma.productView.count({
        where: {
          productId,
          viewedAt: { gte: startDate }
        }
      }),
      this.prisma.qrScan.count({
        where: {
          productId,
          scannedAt: { gte: startDate }
        }
      })
    ]);
    
    return { views, scans };
  }
}
```

---

## 🔧 Configuração e Deploy

### Variáveis de Ambiente
```bash
# .env.production
NODE_ENV=production
PORT=3001
DATABASE_URL=postgresql://user:password@localhost:5432/qrpack
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_S3_BUCKET=qrpack-files
FRONTEND_URL=https://app.qrpack.com
```

### Docker Configuration
```dockerfile
# Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3001

CMD ["npm", "start"]
```

### Docker Compose
```yaml
# docker-compose.yml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
    depends_on:
      - postgres
      - redis
    
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: qrpack
      POSTGRES_USER: qrpack
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    
  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

---

## 🔒 Segurança e Autenticação

### Middleware de Autenticação
```typescript
// src/middleware/auth.ts
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  
  jwt.verify(token, env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    
    req.user = decoded;
    next();
  });
};
```

### Validação de Dados
```typescript
// src/middleware/validation.ts
import { z } from 'zod';

export const createProductSchema = z.object({
  category: z.string().min(1).max(100),
  gramature: z.string().optional(),
  translations: z.record(z.object({
    name: z.string().min(1).max(255),
    description: z.string().max(1000).optional(),
    ingredients: z.string().min(1),
    allergens: z.string().min(1),
    warningText: z.string().min(1)
  }))
});
```

---

## 📊 Monitoramento e Logs

### Configuração do Winston
```typescript
// src/config/logger.ts
import winston from 'winston';

export const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});
```

### Health Check
```typescript
// src/routes/health.ts
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

router.get('/health', async (req, res) => {
  try {
    // Check database
    await prisma.$queryRaw`SELECT 1`;
    
    // Check Redis
    // await redis.ping();
    
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage()
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message
    });
  }
});

export { router as healthRoutes };
```

---

## 🧪 Testes

### Configuração do Jest
```json
// jest.config.js
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/types/**/*'
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html']
};
```

### Exemplo de Teste
```typescript
// src/__tests__/auth.test.ts
import request from 'supertest';
import { app } from '../app';

describe('Authentication', () => {
  describe('POST /auth/register', () => {
    it('should register a new user and company', async () => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({
          user: {
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123'
          },
          company: {
            name: 'Test Company',
            taxId: '12.345.678/0001-90',
            contactEmail: 'contact@example.com'
          }
        });
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.tokens).toBeDefined();
    });
  });
});
```

---

## 🚀 Próximos Passos

### Roadmap de Implementação

#### Fase 1 (Semanas 1-4): Fundação
- ✅ Setup do projeto e configurações
- ✅ Configuração do banco de dados
- ✅ Estrutura base da API
- ✅ Sistema de autenticação

#### Fase 2 (Semanas 5-8): Core Features
- ✅ CRUD de empresas
- ✅ CRUD de produtos
- ✅ Sistema de upload de arquivos
- ✅ API pública para QR codes

#### Fase 3 (Semanas 9-12): Analytics e Otimização
- 📋 Sistema de analytics
- 📋 Cache com Redis
- 📋 Otimização de performance
- 📋 Testes automatizados

#### Fase 4 (Semanas 13-16): Produção
- 📋 Configuração de deploy
- 📋 Monitoramento e logs
- 📋 Backup e recovery
- 📋 Documentação da API

### Melhorias Futuras
- **WebSockets**: Notificações em tempo real
- **GraphQL**: API mais flexível
- **Microserviços**: Separação por domínio
- **Machine Learning**: Analytics preditivos
- **CDN**: Distribuição global de conteúdo

---

## 📚 Recursos Adicionais

### Documentação Técnica
- [Prisma Documentation](https://www.prisma.io/docs)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [JWT Best Practices](https://auth0.com/blog/a-look-at-the-latest-draft-for-jwt-bcp/)

### Ferramentas Recomendadas
- **Postman**: Testes de API
- **DataGrip**: Cliente de banco de dados
- **Docker Desktop**: Containerização
- **AWS CLI**: Deploy na AWS

### Checklist de Produção
- [ ] Configurar HTTPS
- [ ] Implementar rate limiting
- [ ] Configurar backup automático
- [ ] Setup de monitoramento
- [ ] Testes de carga
- [ ] Documentação da API
- [ ] Plano de disaster recovery

---

**Documento criado em:** Janeiro 2024  
**Versão:** 1.0  
**Autor:** Equipe qrPack  
**Próxima revisão:** Março 2024