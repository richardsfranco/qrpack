# Configuração das Tabelas no Supabase

Para que o sistema de cadastro funcione corretamente, você precisa criar as tabelas necessárias no Supabase.

## Passos para configurar:

### 1. Acesse o Supabase Dashboard
- Vá para [https://supabase.com/dashboard](https://supabase.com/dashboard)
- Faça login na sua conta
- Selecione o projeto do seu aplicativo

### 2. Execute o SQL
- No painel lateral, clique em "SQL Editor"
- Clique em "New query"
- Copie todo o conteúdo do arquivo `supabase-tables.sql` 
- Cole no editor SQL
- Clique em "Run" para executar

### 3. Verificar se as tabelas foram criadas
- No painel lateral, clique em "Table Editor"
- Você deve ver as seguintes tabelas:
  - `user_profiles`
  - `companies`

## O que as tabelas fazem:

### `user_profiles`
- Armazena informações adicionais do usuário
- Conecta o usuário do Supabase Auth com os dados da empresa
- Controla o passo do registro (company_setup, completed)

### `companies`
- Armazena todos os dados da empresa
- Endereço, contatos, plano, etc.
- Vinculada ao usuário que a criou

## Segurança (RLS)
- As tabelas têm Row Level Security (RLS) habilitado
- Cada usuário só pode ver/editar seus próprios dados
- Políticas de segurança já configuradas automaticamente

## Após executar o SQL:
1. Teste o registro de um novo usuário
2. Verifique se os dados aparecem nas tabelas
3. Teste o login com o usuário criado

## Troubleshooting:
- Se der erro de permissão, verifique se você é owner do projeto
- Se as tabelas não aparecerem, recarregue a página do dashboard
- Em caso de erro no SQL, execute linha por linha para identificar o problema