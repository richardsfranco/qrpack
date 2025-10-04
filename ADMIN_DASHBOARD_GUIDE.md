# Guia do Dashboard Administrativo

## Visão Geral

O Dashboard Administrativo é uma interface completa para gerenciar usuários, configurações de QR codes, analytics e configurações do sistema. Ele fornece uma visão centralizada de todas as operações da plataforma.

## Acesso

- **URL**: `/admin`
- **Permissões**: Apenas usuários com role de administrador
- **Autenticação**: Requer login com credenciais administrativas

## Funcionalidades Principais

### 1. Visão Geral (Overview)
- **Estatísticas do Sistema**: Cards com métricas principais
- **Distribuição de Planos**: Gráfico de pizza mostrando distribuição de usuários por plano
- **Atividade Recente**: Feed em tempo real das últimas ações no sistema

### 2. Gerenciamento de Usuários
- **Lista de Usuários**: Tabela completa com todos os usuários registrados
- **Filtros**: Por status (ativo, suspenso, pendente) e plano
- **Busca**: Por email ou nome da empresa
- **Ações**:
  - Ver detalhes do usuário
  - Editar informações
  - Suspender/Ativar conta
  - Enviar email
  - Remover usuário
- **Exportação**: Dados em formato CSV/Excel

### 3. Configurações de QR Code
- **URLs Base**: Gerenciamento de URLs para redirecionamento
- **Configuração Ativa**: Visualização da URL atualmente em uso
- **Histórico**: Todas as configurações criadas
- **Ações**:
  - Criar nova configuração
  - Editar configuração existente
  - Ativar/Desativar configuração
  - Remover configuração
  - Copiar URL

### 4. Analytics
- **Scans de QR Code**: Estatísticas de uso
- **Receita por Plano**: Análise financeira
- **Métricas de Crescimento**: Comparações mensais

### 5. Sistema
- **Configurações Gerais**: Parâmetros da aplicação
- **Segurança e Permissões**: Controle de acesso
- **Status do Sistema**: Monitoramento de saúde
- **Configurações de URL**: Gerenciamento de domínios

## Estrutura de Arquivos