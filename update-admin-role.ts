import { supabase } from './src/lib/supabase';

async function updateAdminRole() {
  console.log('🔄 Atualizando role do usuário admin@qrpack.com para admin...');
  
  try {
    // Atualizar o role do usuário
    const { data, error } = await supabase
      .from('users')
      .update({ role: 'admin' })
      .eq('email', 'admin@qrpack.com')
      .select();

    if (error) {
      console.error('❌ Erro ao atualizar role:', error.message);
      return;
    }

    if (data && data.length > 0) {
      console.log('✅ Role atualizado com sucesso!');
      console.log('📧 Email:', data[0].email);
      console.log('👤 Nome:', data[0].name);
      console.log('🔑 Role:', data[0].role);
    } else {
      console.log('⚠️ Usuário admin@qrpack.com não encontrado');
    }

  } catch (error) {
    console.error('❌ Erro inesperado:', error);
  }
}

updateAdminRole().then(() => {
  console.log('🏁 Script finalizado');
  process.exit(0);
});