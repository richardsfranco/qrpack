import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AdminUser } from '@/types/admin';
import { supabase, authHelpers } from '@/lib/supabase';
import { runAllTests } from '@/lib/supabaseTest';
import { registrationTests } from '@/lib/registrationTest';
import type { User } from '@supabase/supabase-js';

interface AuthContextType {
  user: AdminUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  checkPermission: (resource: string, action: string) => boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar sessão atual do Supabase
    const initializeAuth = async () => {
      try {
        const { session } = await authHelpers.getCurrentSession();
        if (session?.user) {
          const userData = await mapSupabaseUserToAdminUser(session.user);
          setUser(userData);
        }
      } catch (error) {
        console.error('Erro ao inicializar autenticação:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
    
    // Executar testes de validação do Supabase
    runAllTests().then(results => {
      console.log('🔍 Testes de validação concluídos:', results);
    });

    // Executar testes de registro (apenas se as tabelas existirem)
    setTimeout(() => {
      registrationTests.checkTables().then(result => {
        if (result.success) {
          console.log('✅ Tabelas configuradas - sistema de registro pronto!');
        } else {
          console.warn('⚠️ Tabelas não configuradas. Execute o SQL do arquivo supabase-tables.sql');
          console.warn('📋 Detalhes:', result.details);
        }
      });
    }, 3000);

    // Escutar mudanças na autenticação
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          const userData = await mapSupabaseUserToAdminUser(session.user);
          setUser(userData);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
        }
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Mapear usuário do Supabase para AdminUser
  const mapSupabaseUserToAdminUser = async (supabaseUser: User): Promise<AdminUser> => {
    // Aqui você pode buscar dados adicionais do usuário em uma tabela personalizada
    // Por enquanto, vamos usar dados básicos do Supabase
    return {
      id: supabaseUser.id,
      email: supabaseUser.email || '',
      name: supabaseUser.user_metadata?.name || supabaseUser.email || 'Usuário',
      role: supabaseUser.user_metadata?.role || 'admin',
      permissions: supabaseUser.user_metadata?.permissions || [
        'users:manage', 
        'companies:manage', 
        'products:manage', 
        'qr_codes:manage', 
        'analytics:read', 
        'system:manage'
      ],
      createdAt: supabaseUser.created_at,
      updatedAt: supabaseUser.updated_at || supabaseUser.created_at
    };
  };



  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const { data, error } = await authHelpers.signIn(email, password);
      
      if (error) {
        return false;
      }
      
      if (data.user) {
        const userData = await mapSupabaseUserToAdminUser(data.user);
        setUser(userData);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Erro no login:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await authHelpers.signOut();
      setUser(null);
    } catch (error) {
      console.error('Erro no logout:', error);
      setUser(null); // Limpar estado local mesmo se houver erro
    }
  };

  const checkPermission = (resource: string, action: string): boolean => {
    if (!user) return false;
    
    if (user.role === 'super_admin') return true;
    
    // Verificar se o usuário tem a permissão no formato "resource:action"
    const permissionString = `${resource}:${action}`;
    return user.permissions.includes(permissionString);
  };

  const isAuthenticated = !!user;
  const isAdmin = user?.role === 'super_admin' || user?.role === 'admin';

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isAdmin,
      login,
      logout,
      checkPermission,
      loading
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}