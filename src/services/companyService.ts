import { supabase } from '@/lib/supabase'
import type { 
  Company, 
  CompanyInsert, 
  CompanyUpdate, 
  UserCompany, 
  UserCompanyInsert,
  UserCompanyRole 
} from '@/lib/supabase'

export interface CreateCompanyData {
  name: string
  taxId: string
  email?: string
  phone?: string
  website?: string
  address?: {
    street?: string
    number?: string
    complement?: string
    city?: string
    state?: string
    country?: string
    zipCode?: string
  }
  logoUrl?: string
  plan?: 'free' | 'basic' | 'premium' | 'enterprise'
}

export interface CompanyWithRole extends Company {
  userRole: 'owner' | 'admin' | 'member'
}

class CompanyService {
  // Criar nova empresa
  async createCompany(userId: string, data: CreateCompanyData): Promise<{ company: Company | null, error: any }> {
    try {
      // 1. Criar empresa
      const { data: company, error: companyError } = await supabase
        .from('companies')
        .insert({
          name: data.name,
          tax_id: data.taxId,
          email: data.email,
          phone: data.phone,
          website: data.website,
          address: data.address,
          logo_url: data.logoUrl,
          plan: data.plan || 'free',
          status: 'active'
        })
        .select()
        .single()

      if (companyError) {
        return { company: null, error: companyError }
      }

      // 2. Associar usuário como owner da empresa
      const { error: relationError } = await supabase
        .from('user_companies')
        .insert({
          user_id: userId,
          company_id: company.id,
          role: 'owner',
          is_active: true
        })

      if (relationError) {
        // Se falhar ao criar relação, deletar empresa criada
        await supabase.from('companies').delete().eq('id', company.id)
        return { company: null, error: relationError }
      }

      return { company, error: null }
    } catch (error) {
      console.error('Erro ao criar empresa:', error)
      return { company: null, error }
    }
  }

  // Obter empresa ativa atual do usuário
  async getCurrentUserCompany(userId: string): Promise<{ company: CompanyWithRole | null, error: any }> {
    try {
      const { data, error } = await supabase
        .from('user_companies')
        .select(`
          role,
          is_active,
          companies (*)
        `)
        .eq('user_id', userId)
        .eq('is_active', true)
        .order('updated_at', { ascending: false })
        .order('joined_at', { ascending: false })
        .limit(1)

      if (error) {
        return { company: null, error }
      }

      const record = Array.isArray(data) ? data[0] : null
      if (!record || !record.companies) {
        return { company: null, error: null }
      }

      const company = record.companies as unknown as Company
      const companyWithRole: CompanyWithRole = {
        ...company,
        userRole: (record.role as 'owner' | 'admin' | 'member') || 'member'
      }

      return { company: companyWithRole, error: null }
    } catch (err) {
      console.error('Erro ao obter empresa atual do usuário:', err)
      return { company: null, error: err }
    }
  }

  // Obter empresas do usuário
  async getUserCompanies(userId: string): Promise<{ companies: CompanyWithRole[], error: any }> {
    try {
      const { data, error } = await supabase
        .from('user_companies')
        .select(`
          role,
          companies (*)
        `)
        .eq('user_id', userId)

      if (error) {
        return { companies: [], error }
      }

      if (!data || !Array.isArray(data)) {
        return { companies: [], error: null }
      }

      const companies: CompanyWithRole[] = data
        .filter(item => item.companies && typeof item.companies === 'object')
        .map(item => {
          const company = item.companies as unknown as Company
          return {
            ...company,
            userRole: item.role as 'owner' | 'admin' | 'member'
          }
        })

      return { companies, error: null }
    } catch (error) {
      console.error('Erro ao buscar empresas:', error)
      return { companies: [], error }
    }
  }

  // Obter empresa por ID
  async getCompanyById(companyId: string, userId?: string): Promise<{ company: CompanyWithRole | null, error: any }> {
    try {
      let query = supabase
        .from('companies')
        .select('*')
        .eq('id', companyId)
        .single()

      const { data: company, error: companyError } = await query

      if (companyError) {
        return { company: null, error: companyError }
      }

      let userRole: 'owner' | 'admin' | 'member' | null = null

      // Se userId fornecido, buscar role do usuário
      if (userId) {
        const { data: userCompany } = await supabase
          .from('user_companies')
          .select('role')
          .eq('user_id', userId)
          .eq('company_id', companyId)
          .single()

        userRole = userCompany?.role || null
      }

      const companyWithRole: CompanyWithRole = {
        ...company,
        userRole: userRole || 'member'
      }

      return { company: companyWithRole, error: null }
    } catch (error) {
      console.error('Erro ao buscar empresa:', error)
      return { company: null, error }
    }
  }

  // Atualizar empresa
  async updateCompany(companyId: string, userId: string, updates: Partial<CreateCompanyData>): Promise<{ company: Company | null, error: any }> {
    try {
      // Verificar se usuário tem permissão (owner ou admin)
      const { data: userCompany } = await supabase
        .from('user_companies')
        .select('role')
        .eq('user_id', userId)
        .eq('company_id', companyId)
        .single()

      if (!userCompany || !['owner', 'admin'].includes(userCompany.role)) {
        return { company: null, error: { message: 'Sem permissão para atualizar empresa' } }
      }

      const updateData: CompanyUpdate = {
        updated_at: new Date().toISOString()
      }

      // Mapear campos
      if (updates.name) updateData.name = updates.name
      if (updates.taxId) updateData.tax_id = updates.taxId
      if (updates.email !== undefined) updateData.email = updates.email
      if (updates.phone !== undefined) updateData.phone = updates.phone
      if (updates.website !== undefined) updateData.website = updates.website
      if (updates.address !== undefined) updateData.address = updates.address
      if (updates.logoUrl !== undefined) updateData.logo_url = updates.logoUrl
      if (updates.plan) updateData.plan = updates.plan

      const { data: company, error } = await supabase
        .from('companies')
        .update(updateData)
        .eq('id', companyId)
        .select()
        .single()

      return { company, error }
    } catch (error) {
      console.error('Erro ao atualizar empresa:', error)
      return { company: null, error }
    }
  }

  // Deletar empresa
  async deleteCompany(companyId: string, userId: string): Promise<{ error: any }> {
    try {
      // Verificar se usuário é owner
      const { data: userCompany } = await supabase
        .from('user_companies')
        .select('role')
        .eq('user_id', userId)
        .eq('company_id', companyId)
        .single()

      if (!userCompany || userCompany.role !== 'owner') {
        return { error: { message: 'Apenas o proprietário pode deletar a empresa' } }
      }

      const { error } = await supabase
        .from('companies')
        .delete()
        .eq('id', companyId)

      return { error }
    } catch (error) {
      console.error('Erro ao deletar empresa:', error)
      return { error }
    }
  }

  // Adicionar usuário à empresa
  async addUserToCompany(companyId: string, userEmail: string, role: 'admin' | 'member', ownerId: string): Promise<{ error: any }> {
    try {
      // Verificar se quem está adicionando é owner ou admin
      const { data: ownerCompany } = await supabase
        .from('user_companies')
        .select('role')
        .eq('user_id', ownerId)
        .eq('company_id', companyId)
        .single()

      if (!ownerCompany || !['owner', 'admin'].includes(ownerCompany.role)) {
        return { error: { message: 'Sem permissão para adicionar usuários' } }
      }

      // Buscar usuário pelo email
      const { data: user } = await supabase
        .from('users')
        .select('id')
        .eq('email', userEmail)
        .single()

      if (!user) {
        return { error: { message: 'Usuário não encontrado' } }
      }

      // Adicionar usuário à empresa
      const { error } = await supabase
        .from('user_companies')
        .insert({
          user_id: user.id,
          company_id: companyId,
          role
        })

      return { error }
    } catch (error) {
      console.error('Erro ao adicionar usuário:', error)
      return { error }
    }
  }

  // Remover usuário da empresa
  async removeUserFromCompany(companyId: string, userId: string, ownerId: string): Promise<{ error: any }> {
    try {
      // Verificar se quem está removendo é owner ou admin
      const { data: ownerCompany } = await supabase
        .from('user_companies')
        .select('role')
        .eq('user_id', ownerId)
        .eq('company_id', companyId)
        .single()

      if (!ownerCompany || !['owner', 'admin'].includes(ownerCompany.role)) {
        return { error: { message: 'Sem permissão para remover usuários' } }
      }

      // Não permitir remover o owner
      const { data: targetUser } = await supabase
        .from('user_companies')
        .select('role')
        .eq('user_id', userId)
        .eq('company_id', companyId)
        .single()

      if (targetUser?.role === 'owner') {
        return { error: { message: 'Não é possível remover o proprietário' } }
      }

      const { error } = await supabase
        .from('user_companies')
        .delete()
        .eq('user_id', userId)
        .eq('company_id', companyId)

      return { error }
    } catch (error) {
      console.error('Erro ao remover usuário:', error)
      return { error }
    }
  }

  // Verificar se CNPJ já existe
  async checkTaxIdExists(taxId: string, excludeCompanyId?: string): Promise<boolean> {
    try {
      let query = supabase
        .from('companies')
        .select('id')
        .eq('tax_id', taxId)

      if (excludeCompanyId) {
        query = query.neq('id', excludeCompanyId)
      }

      const { data, error } = await query.single()

      return !error && !!data
    } catch (error) {
      return false
    }
  }
}

export const companyService = new CompanyService()