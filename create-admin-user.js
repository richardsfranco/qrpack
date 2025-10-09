const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');

// Carregar variáveis de ambiente
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variáveis de ambiente VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY são obrigatórias');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createAdminUser() {
  const adminEmail = 'admin@qrpack.com';
  const adminPassword = 'admin123';
  const adminName = 'Admin QRPack';

  console.log('🚀 Criando usuário admin...');

  try {
    // 1. Tentar registrar o usuário
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: adminEmail,
      password: adminPassword,
      options: {
        data: {
          name: adminName
        }
      }
    });

    if (authError) {
      if (authError.message.includes('already registered')) {
        console.log('⚠️ Usuário já existe, tentando fazer login...');
        
        // Tentar fazer login
        const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
          email: adminEmail,
          password: adminPassword
        });

        if (loginError) {
          console.error('❌ Erro no login:', loginError.message);
          return;
        }

        console.log('✅ Login realizado com sucesso!');
        
        // Verificar se o usuário já é admin
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('role')
          .eq('email', adminEmail)
          .single();

        if (userError) {
          console.error('❌ Erro ao verificar role do usuário:', userError.message);
          return;
        }

        if (userData.role === 'admin') {
          console.log('✅ Usuário já é admin!');
        } else {
          console.log('🔄 Atualizando role para admin...');
          await updateUserRole(loginData.user.id);
        }
        
        return;
      } else {
        console.error('❌ Erro no registro:', authError.message);
        return;
      }
    }

    if (authData.user) {
      console.log('✅ Usuário criado com sucesso!');
      console.log('🔄 Atualizando role para admin...');
      
      // Aguardar um pouco para garantir que o perfil foi criado
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      await updateUserRole(authData.user.id);
    }

  } catch (error) {
    console.error('❌ Erro inesperado:', error.message);
  }
}

async function updateUserRole(userId) {
  try {
    const { error } = await supabase
      .from('users')
      .update({ role: 'admin' })
      .eq('id', userId);

    if (error) {
      console.error('❌ Erro ao atualizar role:', error.message);
    } else {
      console.log('✅ Role atualizado para admin com sucesso!');
      console.log('📧 Email: admin@qrpack.com');
      console.log('🔑 Senha: admin123');
    }
  } catch (error) {
    console.error('❌ Erro ao atualizar role:', error.message);
  }
}

// Executar o script
createAdminUser().then(() => {
  console.log('🏁 Script finalizado');
  process.exit(0);
});