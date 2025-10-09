import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// Tipos exportados para facilitar o uso
export type User = Database['public']['Tables']['users']['Row']
export type UserInsert = Database['public']['Tables']['users']['Insert']
export type UserUpdate = Database['public']['Tables']['users']['Update']

export type Company = Database['public']['Tables']['companies']['Row']
export type CompanyInsert = Database['public']['Tables']['companies']['Insert']
export type CompanyUpdate = Database['public']['Tables']['companies']['Update']

export type UserCompany = Database['public']['Tables']['user_companies']['Row']
export type UserCompanyInsert = Database['public']['Tables']['user_companies']['Insert']
export type UserCompanyUpdate = Database['public']['Tables']['user_companies']['Update']

export type Product = Database['public']['Tables']['products']['Row']
export type ProductInsert = Database['public']['Tables']['products']['Insert']
export type ProductUpdate = Database['public']['Tables']['products']['Update']

export type Manufacturer = Database['public']['Tables']['manufacturers']['Row']
export type ManufacturerInsert = Database['public']['Tables']['manufacturers']['Insert']
export type ManufacturerUpdate = Database['public']['Tables']['manufacturers']['Update']

export type ManufacturerTranslation = Database['public']['Tables']['manufacturer_translations']['Row']
export type ManufacturerTranslationInsert = Database['public']['Tables']['manufacturer_translations']['Insert']
export type ManufacturerTranslationUpdate = Database['public']['Tables']['manufacturer_translations']['Update']

export type ProductTranslation = Database['public']['Tables']['product_translations']['Row']
export type ProductTranslationInsert = Database['public']['Tables']['product_translations']['Insert']
export type ProductTranslationUpdate = Database['public']['Tables']['product_translations']['Update']

export type ProductView = Database['public']['Tables']['product_views']['Row']
export type ProductViewInsert = Database['public']['Tables']['product_views']['Insert']
export type ProductViewUpdate = Database['public']['Tables']['product_views']['Update']

export type QrScan = Database['public']['Tables']['qr_scans']['Row']
export type QrScanInsert = Database['public']['Tables']['qr_scans']['Insert']
export type QrScanUpdate = Database['public']['Tables']['qr_scans']['Update']

export type Recipe = Database['public']['Tables']['recipes']['Row']
export type RecipeInsert = Database['public']['Tables']['recipes']['Insert']
export type RecipeUpdate = Database['public']['Tables']['recipes']['Update']

export type RecipeTranslation = Database['public']['Tables']['recipe_translations']['Row']
export type RecipeTranslationInsert = Database['public']['Tables']['recipe_translations']['Insert']
export type RecipeTranslationUpdate = Database['public']['Tables']['recipe_translations']['Update']

export type AssemblyStep = Database['public']['Tables']['assembly_steps']['Row']
export type AssemblyStepInsert = Database['public']['Tables']['assembly_steps']['Insert']
export type AssemblyStepUpdate = Database['public']['Tables']['assembly_steps']['Update']

export type AssemblyStepTranslation = Database['public']['Tables']['assembly_step_translations']['Row']
export type AssemblyStepTranslationInsert = Database['public']['Tables']['assembly_step_translations']['Insert']
export type AssemblyStepTranslationUpdate = Database['public']['Tables']['assembly_step_translations']['Update']

// Enums exportados
export type UserRole = Database['public']['Enums']['user_role']
export type UserLanguage = Database['public']['Enums']['user_language']
export type CompanyPlan = Database['public']['Enums']['company_plan']
export type CompanyStatus = Database['public']['Enums']['company_status']
export type UserCompanyRole = Database['public']['Enums']['user_company_role']

// Tipos para o banco de dados
export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          role: 'super_admin' | 'admin' | 'support' | 'user'
          language: 'pt' | 'en' | 'es'
          avatar_url: string | null
          phone: string | null
          is_active: boolean
          email_verified: boolean
          last_login_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          name: string
          role?: 'super_admin' | 'admin' | 'support' | 'user'
          language?: 'pt' | 'en' | 'es'
          avatar_url?: string | null
          phone?: string | null
          is_active?: boolean
          email_verified?: boolean
          last_login_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          role?: 'super_admin' | 'admin' | 'support' | 'user'
          language?: 'pt' | 'en' | 'es'
          avatar_url?: string | null
          phone?: string | null
          is_active?: boolean
          email_verified?: boolean
          last_login_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      companies: {
        Row: {
          id: string
          name: string
          tax_id: string
          email: string | null
          phone: string | null
          website: string | null
          address: Record<string, any> | null
          logo_url: string | null
          plan: 'free' | 'basic' | 'premium' | 'enterprise'
          status: 'active' | 'inactive' | 'suspended'
          settings: Record<string, any> | null
          subscription_expires_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          tax_id: string
          email?: string | null
          phone?: string | null
          website?: string | null
          address?: Record<string, any> | null
          logo_url?: string | null
          plan?: 'free' | 'basic' | 'premium' | 'enterprise'
          status?: 'active' | 'inactive' | 'suspended'
          settings?: Record<string, any> | null
          subscription_expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          tax_id?: string
          email?: string | null
          phone?: string | null
          website?: string | null
          address?: Record<string, any> | null
          logo_url?: string | null
          plan?: 'free' | 'basic' | 'premium' | 'enterprise'
          status?: 'active' | 'inactive' | 'suspended'
          settings?: Record<string, any> | null
          subscription_expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      user_companies: {
        Row: {
          id: string
          user_id: string
          company_id: string
          role: 'owner' | 'admin' | 'member'
          permissions: string[] | null
          is_active: boolean
          joined_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          company_id: string
          role?: 'owner' | 'admin' | 'member'
          permissions?: string[] | null
          is_active?: boolean
          joined_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          company_id?: string
          role?: 'owner' | 'admin' | 'member'
          permissions?: string[] | null
          is_active?: boolean
          joined_at?: string
          created_at?: string
          updated_at?: string
        }
      }
      products: {
        Row: {
          id: string
          company_id: string
          manufacturer_id: string | null
          sku: string | null
          barcode: string | null
          category: string | null
          subcategory: string | null
          weight: number | null
          dimensions: string | null
          images: string[] | null
          videos: string[] | null
          documents: string[] | null
          metadata: Record<string, any> | null
          qr_code: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          manufacturer_id?: string | null
          sku?: string | null
          barcode?: string | null
          category?: string | null
          subcategory?: string | null
          weight?: number | null
          dimensions?: string | null
          images?: string[] | null
          videos?: string[] | null
          documents?: string[] | null
          metadata?: Record<string, any> | null
          qr_code?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          manufacturer_id?: string | null
          sku?: string | null
          barcode?: string | null
          category?: string | null
          subcategory?: string | null
          weight?: number | null
          dimensions?: string | null
          images?: string[] | null
          videos?: string[] | null
          documents?: string[] | null
          metadata?: Record<string, any> | null
          qr_code?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      manufacturers: {
        Row: {
          id: string
          name: string
          website: string | null
          logo_url: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          website?: string | null
          logo_url?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          website?: string | null
          logo_url?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      manufacturer_translations: {
        Row: {
          id: string
          manufacturer_id: string
          language: 'pt' | 'en' | 'es'
          name: string
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          manufacturer_id: string
          language: 'pt' | 'en' | 'es'
          name: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          manufacturer_id?: string
          language?: 'pt' | 'en' | 'es'
          name?: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      product_translations: {
        Row: {
          id: string
          product_id: string
          language: 'pt' | 'en' | 'es'
          name: string
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          product_id: string
          language: 'pt' | 'en' | 'es'
          name: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          language?: 'pt' | 'en' | 'es'
          name?: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      recipes: {
        Row: {
          id: string
          product_id: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          product_id: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      recipe_translations: {
        Row: {
          id: string
          recipe_id: string
          language: 'pt' | 'en' | 'es'
          title: string
          ingredients: string
          instructions: string
          prep_time: number | null
          cook_time: number | null
          servings: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          recipe_id: string
          language: 'pt' | 'en' | 'es'
          title: string
          ingredients: string
          instructions: string
          prep_time?: number | null
          cook_time?: number | null
          servings?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          recipe_id?: string
          language?: 'pt' | 'en' | 'es'
          title?: string
          ingredients?: string
          instructions?: string
          prep_time?: number | null
          cook_time?: number | null
          servings?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      assembly_steps: {
        Row: {
          id: string
          product_id: string
          step_order: number
          image_url: string | null
          video_url: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          product_id: string
          step_order: number
          image_url?: string | null
          video_url?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          step_order?: number
          image_url?: string | null
          video_url?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      assembly_step_translations: {
        Row: {
          id: string
          assembly_step_id: string
          language: 'pt' | 'en' | 'es'
          title: string
          description: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          assembly_step_id: string
          language: 'pt' | 'en' | 'es'
          title: string
          description: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          assembly_step_id?: string
          language?: 'pt' | 'en' | 'es'
          title?: string
          description?: string
          created_at?: string
          updated_at?: string
        }
      }
      product_views: {
        Row: {
          id: string
          product_id: string
          user_id: string | null
          session_id: string | null
          ip_address: string | null
          user_agent: string | null
          referrer: string | null
          country: string | null
          city: string | null
          metadata: Record<string, any> | null
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          user_id?: string | null
          session_id?: string | null
          ip_address?: string | null
          user_agent?: string | null
          referrer?: string | null
          country?: string | null
          city?: string | null
          metadata?: Record<string, any> | null
          created_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          user_id?: string | null
          session_id?: string | null
          ip_address?: string | null
          user_agent?: string | null
          referrer?: string | null
          country?: string | null
          city?: string | null
          metadata?: Record<string, any> | null
          created_at?: string
        }
      }
      qr_scans: {
        Row: {
          id: string
          product_id: string
          user_id: string | null
          session_id: string | null
          ip_address: string | null
          user_agent: string | null
          referrer: string | null
          country: string | null
          city: string | null
          scan_method: 'qr_code' | 'barcode' | 'nfc' | 'manual' | null
          metadata: Record<string, any> | null
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          user_id?: string | null
          session_id?: string | null
          ip_address?: string | null
          user_agent?: string | null
          referrer?: string | null
          country?: string | null
          city?: string | null
          scan_method?: 'qr_code' | 'barcode' | 'nfc' | 'manual' | null
          metadata?: Record<string, any> | null
          created_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          user_id?: string | null
          session_id?: string | null
          ip_address?: string | null
          user_agent?: string | null
          referrer?: string | null
          country?: string | null
          city?: string | null
          scan_method?: 'qr_code' | 'barcode' | 'nfc' | 'manual' | null
          metadata?: Record<string, any> | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: 'super_admin' | 'admin' | 'support' | 'user'
      user_language: 'pt' | 'en' | 'es'
      company_plan: 'free' | 'basic' | 'premium' | 'enterprise'
      company_status: 'active' | 'inactive' | 'suspended'
      user_company_role: 'owner' | 'admin' | 'member'
    }
  }
}