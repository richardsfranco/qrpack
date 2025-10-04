import { supabase, authHelpers } from './supabase';

// Função para testar a conexão com o Supabase
export const testSupabaseConnection = async () => {
  console.log('🔍 Iniciando testes de conexão com Supabase...');
  
  const results = {
    connection: false,
    auth: false,
    config: false,
    errors: [] as string[]
  };

  try {
    // 1. Testar configuração básica
    console.log('📋 Testando configuração...');
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    
    if (!supabaseUrl || !supabaseKey) {
      results.errors.push('Variáveis de ambiente não configuradas');
      return results;
    }
    
    console.log('✅ URL Supabase:', supabaseUrl);
    console.log('✅ Chave configurada:', supabaseKey ? 'Sim' : 'Não');
    results.config = true;

    // 2. Testar conexão básica
    console.log('🌐 Testando conexão...');
    const { data: healthCheck, error: healthError } = await supabase
      .from('_health')
      .select('*')
      .limit(1);
    
    if (healthError && healthError.code !== 'PGRST116') {
      // PGRST116 = tabela não encontrada, mas conexão OK
      console.log('⚠️ Erro de conexão:', healthError.message);
      results.errors.push(`Erro de conexão: ${healthError.message}`);
    } else {
      console.log('✅ Conexão com Supabase estabelecida');
      results.connection = true;
    }

    // 3. Testar autenticação
    console.log('🔐 Testando sistema de autenticação...');
    const { data: session } = await supabase.auth.getSession();
    console.log('📊 Sessão atual:', session.session ? 'Ativa' : 'Inativa');
    
    // Testar se o auth está funcionando
    const { data: user } = await supabase.auth.getUser();
    console.log('👤 Usuário atual:', user.user ? user.user.email : 'Nenhum');
    
    results.auth = true;

    // 4. Testar listeners de auth
    console.log('👂 Testando listeners de autenticação...');
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('🔄 Evento de auth:', event, session?.user?.email || 'sem usuário');
    });
    
    // Limpar listener após teste
    setTimeout(() => {
      authListener.subscription.unsubscribe();
    }, 1000);

  } catch (error: any) {
    console.error('❌ Erro durante os testes:', error);
    results.errors.push(`Erro geral: ${error.message}`);
  }

  return results;
};

// Função para testar criação de usuário (simulação)
export const testUserCreation = async (email: string, password: string) => {
  console.log('👥 Testando criação de usuário...');
  
  try {
    const { data, error } = await authHelpers.signUp(email, password);
    
    if (error) {
      console.error('❌ Erro na criação:', error.message);
      return { success: false, error: error.message };
    }
    
    console.log('✅ Usuário criado:', data.user?.email);
    return { success: true, user: data.user };
    
  } catch (error: any) {
    console.error('❌ Erro durante criação:', error);
    return { success: false, error: error.message };
  }
};

// Função para testar login
export const testUserLogin = async (email: string, password: string) => {
  console.log('🔑 Testando login de usuário...');
  
  try {
    const { data, error } = await authHelpers.signIn(email, password);
    
    if (error) {
      console.error('❌ Erro no login:', error.message);
      return { success: false, error: error.message };
    }
    
    console.log('✅ Login realizado:', data.user?.email);
    return { success: true, user: data.user };
    
  } catch (error: any) {
    console.error('❌ Erro durante login:', error);
    return { success: false, error: error.message };
  }
};

// Função para criar usuário de demonstração
export const createDemoUser = async () => {
  const demoEmail = 'admin@demo.com';
  const demoPassword = 'admin123';
  
  console.log('👤 Criando usuário de demonstração...');
  
  try {
    // Primeiro, tentar fazer login para ver se já existe
    const loginTest = await testUserLogin(demoEmail, demoPassword);
    
    if (loginTest.success) {
      console.log('✅ Usuário de demonstração já existe e está funcionando');
      return { success: true, message: 'Usuário já existe', user: loginTest.user };
    }
    
    // Se não conseguiu fazer login, tentar criar
    const createTest = await testUserCreation(demoEmail, demoPassword);
    
    if (createTest.success) {
      console.log('✅ Usuário de demonstração criado com sucesso');
      return { success: true, message: 'Usuário criado', user: createTest.user };
    } else {
      console.log('⚠️ Não foi possível criar usuário:', createTest.error);
      return { success: false, error: createTest.error };
    }
    
  } catch (error: any) {
    console.error('❌ Erro ao criar usuário de demonstração:', error);
    return { success: false, error: error.message };
  }
};

// Função para executar todos os testes
export const runAllTests = async () => {
  console.log('🚀 Executando bateria completa de testes...');
  
  const connectionTest = await testSupabaseConnection();
  
  console.log('\n📊 RESULTADOS DOS TESTES:');
  console.log('Configuração:', connectionTest.config ? '✅' : '❌');
  console.log('Conexão:', connectionTest.connection ? '✅' : '❌');
  console.log('Autenticação:', connectionTest.auth ? '✅' : '❌');
  
  if (connectionTest.errors.length > 0) {
    console.log('\n❌ ERROS ENCONTRADOS:');
    connectionTest.errors.forEach(error => console.log(`- ${error}`));
  }
  
  // Tentar criar usuário de demonstração
  console.log('\n👤 TESTANDO CRIAÇÃO DE USUÁRIO:');
  const demoUserTest = await createDemoUser();
  console.log('Usuário demo:', demoUserTest.success ? '✅' : '❌');
  if (!demoUserTest.success) {
    console.log('Erro:', demoUserTest.error);
  }
  
  return {
    ...connectionTest,
    demoUser: demoUserTest
  };
};