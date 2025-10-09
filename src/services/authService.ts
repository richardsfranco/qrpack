import { supabase } from '@/lib/supabase'
import type { User, AuthError } from '@supabase/supabase-js'

export interface RegisterData {
  email: string
  password: string
  name: string
}

export interface LoginData {
  email: string
  password: string
}

export interface AuthResponse {
  user: User | null
  error: AuthError | null
}

export interface UserProfile {
  id: string
  email: string
  name: string
  role: 'user' | 'admin' | 'super_admin'
  email_verified: boolean
  created_at: string
  updated_at: string
  last_login: string | null
  is_active: boolean
}

class AuthService {
  // Registrar novo usuário
  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      // 1. Criar usuário no Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            name: data.name
          }
        }
      })

      if (authError) {
        return { user: null, error: authError }
      }

      // 2. Se o usuário foi criado, criar perfil na tabela users
      if (authData.user) {
        const { error: profileError } = await supabase
          .from('users')
          .insert({
            id: authData.user.id,
            email: data.email,
            name: data.name,
            role: 'user',
            email_verified: false,
            is_active: true
          })

        if (profileError) {
          console.error('Erro ao criar perfil do usuário:', profileError)
          // Não retornamos erro aqui pois o usuário foi criado no Auth
        }
      }

      return { user: authData.user, error: null }
    } catch (error) {
      console.error('Erro no registro:', error)
      return { 
        user: null, 
        error: { 
          message: 'Erro interno do servidor',
          name: 'InternalError',
          status: 500
        } as AuthError 
      }
    }
  }

  // Login do usuário
  async login(data: LoginData): Promise<AuthResponse> {
    try {
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password
      })

      if (error) {
        return { user: null, error }
      }

      // Atualizar último login
      if (authData.user) {
        await supabase
          .from('users')
          .update({ 
            last_login: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .eq('id', authData.user.id)
      }

      return { user: authData.user, error: null }
    } catch (error) {
      console.error('Erro no login:', error)
      return { 
        user: null, 
        error: { 
          message: 'Erro interno do servidor',
          name: 'InternalError',
          status: 500
        } as AuthError 
      }
    }
  }

  // Logout
  async logout(): Promise<{ error: AuthError | null }> {
    const { error } = await supabase.auth.signOut()
    return { error }
  }

  // Obter usuário atual
  async getCurrentUser(): Promise<User | null> {
    const { data: { user } } = await supabase.auth.getUser()
    return user
  }

  // Obter perfil completo do usuário
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        console.error('Erro ao buscar perfil:', error)
        return null
      }

      return data
    } catch (error) {
      console.error('Erro ao buscar perfil:', error)
      return null
    }
  }

  // Obter perfil do usuário atual
  async getCurrentUserProfile(): Promise<UserProfile | null> {
    const user = await this.getCurrentUser()
    if (!user) return null
    
    return this.getUserProfile(user.id)
  }

  // Verificar se usuário está autenticado
  async isAuthenticated(): Promise<boolean> {
    const user = await this.getCurrentUser()
    return !!user
  }

  // Resetar senha
  async resetPassword(email: string): Promise<{ error: AuthError | null }> {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`
    })
    return { error }
  }

  // Atualizar senha
  async updatePassword(newPassword: string): Promise<{ error: AuthError | null }> {
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    })
    return { error }
  }

  // Atualizar perfil do usuário
  async updateProfile(userId: string, updates: Partial<UserProfile>): Promise<{ error: any }> {
    try {
      const { error } = await supabase
        .from('users')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)

      return { error }
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error)
      return { error }
    }
  }

  // Escutar mudanças de autenticação
  onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback)
  }

  // Verificar se email existe
  async checkEmailExists(email: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .single()

      return !error && !!data
    } catch (error) {
      return false
    }
  }
}

export const authService = new AuthService()