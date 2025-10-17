import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService, type UserProfile } from '@/services/authService';
import { supabase } from '@/lib/supabase';
import type { User as SupabaseUser } from '@supabase/supabase-js';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'super_admin' | 'admin' | 'support' | 'user';
  permissions: string[];
  profile?: UserProfile;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  checkPermission: (resource: string, action: string) => boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

// Função para mapear permissões baseadas no role
const getPermissionsByRole = (role: 'super_admin' | 'admin' | 'support' | 'user'): string[] => {
  switch (role) {
    case 'super_admin':
      return ['*']; // Todas as permissões
    case 'admin':
      return [
        'users:manage', 
        'companies:manage', 
        'products:manage', 
        'qr_codes:manage', 
        'analytics:read', 
        'system:read'
      ];
    case 'support':
      return [
        'users:read', 
        'companies:read', 
        'products:read', 
        'qr_codes:read', 
        'analytics:read'
      ];
    case 'user':
    default:
      return [
        'companies:read', 
        'companies:write', 
        'products:read', 
        'products:write', 
        'qr_codes:read'
      ];
  }
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Função para carregar dados do usuário
  const loadUserData = async (supabaseUser: SupabaseUser) => {
    try {
      const profile = await authService.getUserProfile(supabaseUser.id);
      
      if (profile) {
        const userData: User = {
          id: profile.id,
          email: profile.email,
          name: profile.name,
          role: profile.role,
          permissions: getPermissionsByRole(profile.role),
          profile
        };
        
        setUser(userData);
        return;
      }

      // Fallback quando o perfil não é carregado (RLS ou ausência de linha)
      const fallbackRole: 'user' = 'user';
      const fallbackName = (supabaseUser.user_metadata && (supabaseUser.user_metadata.name || supabaseUser.user_metadata.full_name)) || supabaseUser.email || '';
      const fallbackUser: User = {
        id: supabaseUser.id,
        email: supabaseUser.email || '',
        name: fallbackName,
        role: fallbackRole,
        permissions: getPermissionsByRole(fallbackRole),
      };
      setUser(fallbackUser);
    } catch (error) {
      console.error('Erro ao carregar dados do usuário:', error);
      // Mesmo em erro, garantir que sessão válida deixa o app autenticado
      const fallbackRole: 'user' = 'user';
      const fallbackName = (supabaseUser.user_metadata && (supabaseUser.user_metadata.name || supabaseUser.user_metadata.full_name)) || supabaseUser.email || '';
      setUser({
        id: supabaseUser.id,
        email: supabaseUser.email || '',
        name: fallbackName,
        role: fallbackRole,
        permissions: getPermissionsByRole(fallbackRole),
      });
    }
  };

  useEffect(() => {
    // Verificar sessão atual
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          await loadUserData(session.user);
        }
      } catch (error) {
        console.error('Erro ao verificar sessão:', error);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    // Escutar mudanças de autenticação
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          await loadUserData(session.user);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
        }
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    setLoading(true);
    try {
      const { user: supabaseUser, error } = await authService.login({ email, password });
      
      if (error) {
        throw new Error(error.message || 'Falha na autenticação');
      }

      if (supabaseUser) {
        await loadUserData(supabaseUser);
      }
    } catch (error) {
      console.error('Erro no login:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string): Promise<void> => {
    setLoading(true);
    try {
      const { user: supabaseUser, error } = await authService.register({ email, password, name });
      
      if (error) {
        throw new Error(error.message || 'Falha no registro');
      }

      if (supabaseUser) {
        await loadUserData(supabaseUser);
      }
    } catch (error) {
      console.error('Erro no registro:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    setLoading(true);
    try {
      const { error } = await authService.logout();
      if (error) {
        console.error('Erro no logout:', error);
      }
      setUser(null);
    } catch (error) {
      console.error('Erro no logout:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshUser = async (): Promise<void> => {
    const currentUser = await authService.getCurrentUser();
    if (currentUser) {
      await loadUserData(currentUser);
    }
  };

  const checkPermission = (resource: string, action: string): boolean => {
    if (!user) return false;
    
    // Super admin tem todas as permissões
    if (user.role === 'super_admin' || user.permissions.includes('*')) return true;
    
    // Verificar permissão específica
    const permission = `${resource}:${action}`;
    return user.permissions.includes(permission) || user.permissions.includes(`${resource}:manage`);
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    loading,
    login,
    logout,
    register,
    checkPermission,
    refreshUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}