import { supabase, authHelpers } from './supabase';

export interface RegistrationTestResult {
  success: boolean;
  message: string;
  details?: any;
}

export const registrationTests = {
  // Teste 1: Verificar se as tabelas existem
  async checkTables(): Promise<RegistrationTestResult> {
    try {
      console.log('🔍 Verificando se as tabelas existem...');
      
      // Verificar tabela user_profiles
      const { data: profilesData, error: profilesError } = await supabase
        .from('user_profiles')
        .select('*')
        .limit(1);
      
      if (profilesError) {
        return {
          success: false,
          message: 'Tabela user_profiles não encontrada',
          details: profilesError
        };
      }
      
      // Verificar tabela companies
      const { data: companiesData, error: companiesError } = await supabase
        .from('companies')
        .select('*')
        .limit(1);
      
      if (companiesError) {
        return {
          success: false,
          message: 'Tabela companies não encontrada',
          details: companiesError
        };
      }
      
      return {
        success: true,
        message: 'Todas as tabelas estão configuradas corretamente'
      };
      
    } catch (error) {
      return {
        success: false,
        message: 'Erro ao verificar tabelas',
        details: error
      };
    }
  },

  // Teste 2: Criar usuário de teste
  async createTestUser(email: string, password: string): Promise<RegistrationTestResult> {
    try {
      console.log('👤 Criando usuário de teste...');
      
      const { data, error } = await authHelpers.signUp(email, password, {
        full_name: 'Usuário Teste',
        company_name: '',
        registration_step: 'company_setup'
      });
      
      if (error) {
        return {
          success: false,
          message: 'Erro ao criar usuário',
          details: error
        };
      }
      
      return {
        success: true,
        message: 'Usuário criado com sucesso',
        details: data
      };
      
    } catch (error) {
      return {
        success: false,
        message: 'Erro inesperado ao criar usuário',
        details: error
      };
    }
  },

  // Teste 3: Fazer login com usuário de teste
  async loginTestUser(email: string, password: string): Promise<RegistrationTestResult> {
    try {
      console.log('🔐 Fazendo login com usuário de teste...');
      
      const { data, error } = await authHelpers.signIn(email, password);
      
      if (error) {
        return {
          success: false,
          message: 'Erro ao fazer login',
          details: error
        };
      }
      
      return {
        success: true,
        message: 'Login realizado com sucesso',
        details: data
      };
      
    } catch (error) {
      return {
        success: false,
        message: 'Erro inesperado ao fazer login',
        details: error
      };
    }
  },

  // Teste 4: Salvar dados da empresa
  async saveTestCompany(userId: string): Promise<RegistrationTestResult> {
    try {
      console.log('🏢 Salvando dados da empresa de teste...');
      
      const companyData = {
        user_id: userId,
        name: 'Empresa Teste Ltda',
        tax_id: '12.345.678/0001-90',
        primary_language: 'pt',
        zip_code: '01234-567',
        street: 'Rua Teste',
        number: '123',
        city: 'São Paulo',
        state: 'SP',
        country: 'BR',
        contact_email: 'contato@empresateste.com',
        plan: 'basic'
      };

      const { data, error } = await supabase
        .from('companies')
        .insert([companyData])
        .select()
        .single();

      if (error) {
        return {
          success: false,
          message: 'Erro ao salvar empresa',
          details: error
        };
      }

      // Atualizar perfil do usuário
      const { error: profileError } = await supabase
        .from('user_profiles')
        .upsert({
          user_id: userId,
          full_name: 'Usuário Teste',
          company_name: 'Empresa Teste Ltda',
          company_id: data.id,
          registration_step: 'completed'
        });

      if (profileError) {
        return {
          success: false,
          message: 'Erro ao atualizar perfil',
          details: profileError
        };
      }
      
      return {
        success: true,
        message: 'Empresa salva com sucesso',
        details: data
      };
      
    } catch (error) {
      return {
        success: false,
        message: 'Erro inesperado ao salvar empresa',
        details: error
      };
    }
  },

  // Teste 5: Verificar dados salvos
  async verifyUserData(userId: string): Promise<RegistrationTestResult> {
    try {
      console.log('✅ Verificando dados salvos...');
      
      // Verificar perfil do usuário
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (profileError) {
        return {
          success: false,
          message: 'Perfil do usuário não encontrado',
          details: profileError
        };
      }

      // Verificar empresa
      const { data: company, error: companyError } = await supabase
        .from('companies')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (companyError) {
        return {
          success: false,
          message: 'Empresa não encontrada',
          details: companyError
        };
      }
      
      return {
        success: true,
        message: 'Todos os dados foram salvos corretamente',
        details: { profile, company }
      };
      
    } catch (error) {
      return {
        success: false,
        message: 'Erro ao verificar dados',
        details: error
      };
    }
  },

  // Executar todos os testes
  async runFullRegistrationTest(): Promise<void> {
    console.log('🚀 Iniciando teste completo de registro...');
    
    const testEmail = `teste.${Date.now()}@exemplo.com`;
    const testPassword = 'teste123456';
    let userId: string | null = null;

    try {
      // Teste 1: Verificar tabelas
      const tablesResult = await this.checkTables();
      console.log('📋 Teste de tabelas:', tablesResult);

      if (!tablesResult.success) {
        console.error('❌ Teste falhou: Tabelas não configuradas');
        return;
      }

      // Teste 2: Criar usuário
      const userResult = await this.createTestUser(testEmail, testPassword);
      console.log('👤 Teste de criação de usuário:', userResult);

      if (!userResult.success) {
        console.error('❌ Teste falhou: Não foi possível criar usuário');
        return;
      }

      userId = userResult.details?.user?.id;

      // Teste 3: Login
      const loginResult = await this.loginTestUser(testEmail, testPassword);
      console.log('🔐 Teste de login:', loginResult);

      if (!loginResult.success) {
        console.error('❌ Teste falhou: Não foi possível fazer login');
        return;
      }

      // Teste 4: Salvar empresa
      if (userId) {
        const companyResult = await this.saveTestCompany(userId);
        console.log('🏢 Teste de empresa:', companyResult);

        if (!companyResult.success) {
          console.error('❌ Teste falhou: Não foi possível salvar empresa');
          return;
        }

        // Teste 5: Verificar dados
        const verifyResult = await this.verifyUserData(userId);
        console.log('✅ Teste de verificação:', verifyResult);

        if (verifyResult.success) {
          console.log('🎉 TODOS OS TESTES PASSARAM! O sistema de registro está funcionando corretamente.');
        } else {
          console.error('❌ Teste falhou: Dados não foram salvos corretamente');
        }
      }

    } catch (error) {
      console.error('💥 Erro durante os testes:', error);
    }
  }
};

// Executar testes automaticamente se estiver em desenvolvimento
if (import.meta.env.DEV) {
  // Aguardar um pouco para garantir que o Supabase está inicializado
  setTimeout(() => {
    registrationTests.runFullRegistrationTest();
  }, 2000);
}