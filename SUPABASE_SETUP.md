# Configuração do Supabase para QRPack

Este guia explica como configurar o banco de dados Supabase para o projeto QRPack.

## Pré-requisitos

1. Conta no Supabase (https://supabase.com)
2. Projeto `qrpack` já criado no Supabase
3. Acesso ao SQL Editor do Supabase

## Passos de Configuração

### 1. Executar o Schema Principal

1. Acesse o painel do Supabase
2. Vá para **SQL Editor**
3. Crie uma nova query
4. Copie e cole o conteúdo do arquivo `supabase-schema.sql`
5. Execute o script clicando em **Run**

Este script irá:
- Criar todas as tabelas necessárias
- Definir tipos customizados (enums)
- Criar índices para performance
- Configurar triggers para `updated_at`
- Inserir dados iniciais (fabricantes padrão)

### 2. Configurar Row Level Security (RLS)

1. No SQL Editor, crie uma nova query
2. Copie e cole o conteúdo do arquivo `supabase-rls-policies.sql`
3. Execute o script

Este script irá:
- Habilitar RLS em todas as tabelas
- Criar políticas de segurança
- Configurar permissões adequadas
- Permitir acesso público para QR codes

### 3. Configurar Storage

Execute o script de configuração do Storage:

```sql
-- Execute o arquivo supabase-storage-setup.sql
-- Este arquivo criará todos os buckets e políticas RLS necessárias
```

**Buckets criados:**
- `product-images` (público, 5MB, imagens)
- `product-documents` (privado, 10MB, documentos)
- `product-videos` (público, 50MB, vídeos)
- `user-avatars` (público, 2MB, avatars)
- `company-logos` (público, 2MB, logos)

**Políticas RLS configuradas:**
- Usuários só podem acessar arquivos de produtos da sua empresa
- Usuários só podem gerenciar seus próprios avatars
- Apenas owners/admins podem gerenciar logos da empresa

### 4. Configurar Authentication

1. Vá para **Authentication** > **Settings**
2. Configure os provedores desejados (Email, Google, etc.)
3. Ajuste as configurações de email se necessário

### 5. Obter Credenciais

1. Vá para **Settings** > **API**
2. Copie:
   - **Project URL** (para `VITE_SUPABASE_URL`)
   - **anon public key** (para `VITE_SUPABASE_ANON_KEY`)

### 6. Atualizar Variáveis de Ambiente

No arquivo `.env` do projeto, certifique-se de que as variáveis estão configuradas:

```env
VITE_SUPABASE_URL=sua_url_do_projeto
VITE_SUPABASE_ANON_KEY=sua_chave_anonima
VITE_USE_SUPABASE=true
```

## Estrutura do Banco de Dados

### Tabelas Principais

- **users**: Perfis de usuários (estende auth.users)
- **companies**: Empresas/organizações
- **user_companies**: Relacionamento usuário-empresa com roles
- **products**: Produtos das empresas
- **manufacturers**: Fabricantes
- **recipes**: Instruções de montagem
- **assembly_steps**: Passos das instruções

### Tabelas de Tradução

- **product_translations**: Traduções de produtos
- **manufacturer_translations**: Traduções de fabricantes
- **recipe_translations**: Traduções de receitas
- **assembly_step_translations**: Traduções de passos

### Tabelas de Analytics

- **product_views**: Visualizações de produtos
- **qr_scans**: Escaneamentos de QR codes

## Políticas de Segurança (RLS)

### Princípios

1. **Isolamento por empresa**: Usuários só veem dados de suas empresas
2. **Controle de roles**: Diferentes permissões por role na empresa
3. **Acesso público**: QR codes podem ser acessados sem autenticação
4. **Super admin**: Acesso total para administração

### Roles de Usuário

- **super_admin**: Acesso total ao sistema
- **admin**: Administração de empresas
- **support**: Suporte técnico (somente leitura)
- **user**: Usuário padrão

### Roles na Empresa

- **owner**: Proprietário da empresa
- **admin**: Administrador da empresa
- **member**: Membro da empresa

## Verificação da Instalação

Execute as seguintes queries para verificar se tudo foi instalado corretamente:

```sql
-- Verificar tabelas criadas
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- Verificar políticas RLS
SELECT schemaname, tablename, policyname 
FROM pg_policies 
WHERE schemaname = 'public';

-- Verificar dados iniciais
SELECT * FROM public.manufacturers;
SELECT * FROM public.manufacturer_translations;
```

## Próximos Passos

Após a configuração do banco:

1. Testar a autenticação no frontend
2. Implementar CRUD de empresas
3. Implementar CRUD de produtos
4. Configurar upload de arquivos
5. Implementar analytics

## Troubleshooting

### Erro de Permissão

Se houver erros de permissão, verifique:
- RLS está habilitado nas tabelas
- Políticas foram criadas corretamente
- Usuário está autenticado

### Erro de Foreign Key

Se houver erros de chave estrangeira:
- Execute o schema principal antes das políticas
- Verifique se todas as tabelas foram criadas

### Erro de Tipo

Se houver erros de tipo:
- Verifique se os enums foram criados
- Execute o script completo sem interrupções

## Suporte

Para problemas específicos:
1. Verifique os logs do Supabase
2. Consulte a documentação oficial
3. Verifique as políticas RLS no painel