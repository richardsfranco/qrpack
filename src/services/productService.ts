import { supabase } from '@/lib/supabase';
import type { Product, ProductInsert, ProductUpdate, ProductTranslationInsert } from '@/lib/supabase';

export interface CreateProductData {
  name: string;
  description?: string;
  sku?: string;
  barcode?: string;
  category?: string;
  subcategory?: string;
  weight?: number;
  dimensions?: {
    width?: number;
    height?: number;
    depth?: number;
    unit?: string;
  };
  manufacturerId?: string;
  images?: string[];
  videos?: string[];
  documents?: string[];
  metadata?: Record<string, any>;
}

export interface ProductWithTranslations extends Product {
  translations?: Array<{
    language: string;
    name: string;
    description?: string;
  }>;
  manufacturer?: {
    id: string;
    name: string;
  };
}

class ProductService {
  // Criar produto
  async createProduct(data: CreateProductData): Promise<{ product: ProductWithTranslations | null, error: any }> {
    try {
      const companyId = await this.getUserCompanyId();
      
      if (!companyId) {
        throw new Error('Empresa não encontrada para o usuário');
      }

      const productData: ProductInsert = {
        company_id: companyId,
        name: data.name, // Campo obrigatório adicionado
        description: data.description || null,
        sku: data.sku || null,
        barcode: data.barcode || null,
        category: data.category || null,
        subcategory: data.subcategory || null,
        weight: data.weight || null,
        dimensions: data.dimensions ? JSON.stringify(data.dimensions) : null,
        manufacturer_id: data.manufacturerId || null,
        images: data.images || [],
        videos: data.videos || [],
        documents: data.documents || [],
        metadata: data.metadata || {},
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { data: product, error } = await supabase
        .from('products')
        .insert(productData)
        .select(`
          *,
          manufacturers (
            id,
            name
          )
        `)
        .single();

      if (product && !error) {
        // Criar tradução em português
        const translationData: ProductTranslationInsert = {
          product_id: product.id,
          language: 'pt',
          name: data.name,
          description: data.description || null
        };

        const { error: translationError } = await supabase
          .from('product_translations')
          .insert(translationData);

        if (translationError) {
          console.error('Erro ao criar tradução:', translationError);
        }
      }

      const productWithTranslations: ProductWithTranslations = {
        ...product,
        manufacturer: product?.manufacturers ? {
          id: product.manufacturers.id,
          name: product.manufacturers.name
        } : undefined
      };

      return { product: productWithTranslations, error };
    } catch (error) {
      console.error('Erro ao criar produto:', error);
      return { product: null, error };
    }
  }

  // Obter companyId do usuário autenticado
  private async getUserCompanyId(): Promise<string | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('Usuário não autenticado');
      }

      // Seleciona a empresa ativa mais recente (evita erro quando há múltiplas linhas)
      const { data, error } = await supabase
        .from('user_companies')
        .select('company_id, updated_at, joined_at')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .order('updated_at', { ascending: false })
        .order('joined_at', { ascending: false })
        .limit(1);

      if (error) {
        console.error('Erro ao buscar empresa do usuário:', error);
        return null;
      }

      const first = Array.isArray(data) ? data[0] : null;
      if (first?.company_id) {
        return first.company_id;
      }

      // Fallback: qualquer vínculo do usuário (mesmo inativo), pegando o mais recente
      const { data: fallback, error: fallbackError } = await supabase
        .from('user_companies')
        .select('company_id, updated_at, joined_at')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })
        .order('joined_at', { ascending: false })
        .limit(1);

      if (fallbackError) {
        console.error('Erro ao buscar fallback de empresa do usuário:', fallbackError);
        return null;
      }

      return Array.isArray(fallback) && fallback[0]?.company_id ? fallback[0].company_id : null;
    } catch (error) {
      console.error('Erro ao obter companyId:', error);
      return null;
    }
  }

  // Método simplificado para obter produtos (usado pela ProductList)
  async getProducts(options?: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
  }): Promise<{ products: any[], error: any, totalCount: number, totalPages: number }> {
    try {
      const companyId = await this.getUserCompanyId();
      
      if (!companyId) {
        throw new Error('Empresa não encontrada para o usuário');
      }
      
      const page = options?.page || 1;
      const limit = options?.limit || 10;
      const offset = (page - 1) * limit;

      const result = await this.getCompanyProducts(companyId, {
        limit,
        offset,
        search: options?.search,
        category: options?.category,
        isActive: true
      });

      const totalPages = Math.ceil((result.count || 0) / limit);

      return {
        products: result.products,
        error: result.error,
        totalCount: result.count || 0,
        totalPages
      };
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
      return { products: [], error, totalCount: 0, totalPages: 0 };
    }
  }

  // Obter produtos da empresa
  async getCompanyProducts(companyId: string, options?: {
    limit?: number;
    offset?: number;
    search?: string;
    category?: string;
    isActive?: boolean;
  }): Promise<{ products: ProductWithTranslations[], error: any, count?: number }> {
    try {
      let query = supabase
        .from('products')
        .select(`
          *,
          manufacturers (
            id,
            name
          ),
          product_translations (
            language,
            name,
            description
          )
        `, { count: 'exact' })
        .eq('company_id', companyId);

      // Filtros
      if (options?.isActive !== undefined) {
        query = query.eq('is_active', options.isActive);
      }

      if (options?.category) {
        query = query.eq('category', options.category);
      }

      if (options?.search) {
        query = query.or(`name.ilike.%${options.search}%,description.ilike.%${options.search}%,sku.ilike.%${options.search}%`);
      }

      // Paginação
      if (options?.limit) {
        query = query.limit(options.limit);
      }

      if (options?.offset) {
        query = query.range(options.offset, (options.offset + (options.limit || 10)) - 1);
      }

      // Ordenação
      query = query.order('created_at', { ascending: false });

      const { data, error, count } = await query;

      if (error) {
        return { products: [], error, count: 0 };
      }

      const products: ProductWithTranslations[] = data.map(product => ({
        ...product,
        manufacturer: product.manufacturers ? {
          id: product.manufacturers.id,
          name: product.manufacturers.name
        } : undefined,
        translations: product.product_translations || []
      }));

      return { products, error: null, count: count || 0 };
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
      return { products: [], error, count: 0 };
    }
  }

  // Obter produto público por ID (sem company_id)
  async getPublicProductById(productId: string): Promise<{ product: ProductWithTranslations | null, error: any }> {
    try {
      const { data: product, error } = await supabase
        .from('products')
        .select(`
          *,
          companies (*),
          manufacturers (
            id,
            name,
            website,
            logo_url
          ),
          product_translations (
            language,
            name,
            description
          )
        `)
        .eq('id', productId)
        .eq('is_active', true)
        .single();

      if (error) {
        return { product: null, error };
      }

      const productWithTranslations: ProductWithTranslations = {
        ...product,
        manufacturer: product.manufacturers ? {
          id: product.manufacturers.id,
          name: product.manufacturers.name
        } : undefined,
        translations: product.product_translations || []
      };

      return { product: productWithTranslations, error: null };
    } catch (error) {
      console.error('Erro ao buscar produto público:', error);
      return { product: null, error };
    }
  }

  // Obter produto por ID
  async getProductById(productId: string): Promise<{ product: ProductWithTranslations | null, error: any }> {
    try {
      const companyId = await this.getUserCompanyId();
      
      if (!companyId) {
        throw new Error('Empresa não encontrada para o usuário');
      }

      const { data: product, error } = await supabase
        .from('products')
        .select(`
          *,
          manufacturers (
            id,
            name
          ),
          product_translations (
            language,
            name,
            description
          )
        `)
        .eq('id', productId)
        .eq('company_id', companyId)
        .single();

      if (error) {
        return { product: null, error };
      }

      const productWithTranslations: ProductWithTranslations = {
        ...product,
        manufacturer: product.manufacturers ? {
          id: product.manufacturers.id,
          name: product.manufacturers.name
        } : undefined,
        translations: product.product_translations || []
      };

      return { product: productWithTranslations, error: null };
    } catch (error) {
      console.error('Erro ao buscar produto:', error);
      return { product: null, error };
    }
  }

  // Atualizar produto
  async updateProduct(productId: string, updates: Partial<CreateProductData>): Promise<{ product: Product | null, error: any }> {
    try {
      const companyId = await this.getUserCompanyId();
      
      if (!companyId) {
        throw new Error('Empresa não encontrada para o usuário');
      }

      const updateData: ProductUpdate = {
        updated_at: new Date().toISOString()
      };

      // Mapear campos (removendo name e description que vão para translations)
      if (updates.sku !== undefined) updateData.sku = updates.sku;
      if (updates.barcode !== undefined) updateData.barcode = updates.barcode;
      if (updates.category !== undefined) updateData.category = updates.category;
      if (updates.subcategory !== undefined) updateData.subcategory = updates.subcategory;
      if (updates.weight !== undefined) updateData.weight = updates.weight;
      if (updates.dimensions !== undefined) updateData.dimensions = updates.dimensions ? JSON.stringify(updates.dimensions) : null;
      if (updates.manufacturerId !== undefined) updateData.manufacturer_id = updates.manufacturerId;
      if (updates.images !== undefined) updateData.images = updates.images;
      if (updates.videos !== undefined) updateData.videos = updates.videos;
      if (updates.documents !== undefined) updateData.documents = updates.documents;
      if (updates.metadata !== undefined) updateData.metadata = updates.metadata;

      const { data: product, error } = await supabase
        .from('products')
        .update(updateData)
        .eq('id', productId)
        .eq('company_id', companyId)
        .select()
        .single();

      if (error || !product) {
        return { product: null, error };
      }

      // Atualizar traduções se name ou description foram fornecidos
      if (updates.name !== undefined || updates.description !== undefined) {
        const { data: existingTranslation } = await supabase
          .from('product_translations')
          .select('id')
          .eq('product_id', productId)
          .eq('language', 'pt')
          .single();

        if (existingTranslation) {
          // Atualizar tradução existente
          const translationUpdate: any = {};
          if (updates.name !== undefined) translationUpdate.name = updates.name;
          if (updates.description !== undefined) translationUpdate.description = updates.description;

          await supabase
            .from('product_translations')
            .update(translationUpdate)
            .eq('id', existingTranslation.id);
        } else if (updates.name) {
          // Criar nova tradução
          const translationData: ProductTranslationInsert = {
            product_id: productId,
            language: 'pt',
            name: updates.name,
            description: updates.description || null
          };

          await supabase
            .from('product_translations')
            .insert(translationData);
        }
      }

      return { product, error: null };
    } catch (error) {
      console.error('Erro ao atualizar produto:', error);
      return { product: null, error };
    }
  }

  // Deletar produto (soft delete)
  async deleteProduct(productId: string): Promise<{ error: any }> {
    try {
      const companyId = await this.getUserCompanyId();
      
      if (!companyId) {
        throw new Error('Empresa não encontrada para o usuário');
      }

      const { error } = await supabase
        .from('products')
        .update({ is_active: false, updated_at: new Date().toISOString() })
        .eq('id', productId)
        .eq('company_id', companyId);

      return { error };
    } catch (error) {
      console.error('Erro ao deletar produto:', error);
      return { error };
    }
  }

  // Deletar produto permanentemente
  async deleteProductPermanently(productId: string): Promise<{ error: any }> {
    try {
      const companyId = await this.getUserCompanyId();
      
      if (!companyId) {
        throw new Error('Empresa não encontrada para o usuário');
      }

      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId)
        .eq('company_id', companyId);

      return { error };
    } catch (error) {
      console.error('Erro ao deletar produto permanentemente:', error);
      return { error };
    }
  }

  // Verificar se SKU já existe
  async checkSkuExists(sku: string, companyId: string, excludeProductId?: string): Promise<boolean> {
    try {
      let query = supabase
        .from('products')
        .select('id')
        .eq('sku', sku)
        .eq('company_id', companyId);

      if (excludeProductId) {
        query = query.neq('id', excludeProductId);
      }

      const { data, error } = await query.single();

      return !error && !!data;
    } catch (error) {
      return false;
    }
  }

  // Verificar se código de barras já existe
  async checkBarcodeExists(barcode: string, companyId: string, excludeProductId?: string): Promise<boolean> {
    try {
      let query = supabase
        .from('products')
        .select('id')
        .eq('barcode', barcode)
        .eq('company_id', companyId);

      if (excludeProductId) {
        query = query.neq('id', excludeProductId);
      }

      const { data, error } = await query.single();

      return !error && !!data;
    } catch (error) {
      return false;
    }
  }

  // Upload de imagem para Supabase Storage
  async uploadProductImage(file: File, productId: string): Promise<{ url: string | null, error: any }> {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${productId}/${Date.now()}.${fileExt}`;

      const { data, error } = await supabase.storage
        .from('product-images')
        .upload(fileName, file);

      if (error) {
        return { url: null, error };
      }

      const { data: { publicUrl } } = supabase.storage
        .from('product-images')
        .getPublicUrl(data.path);

      return { url: publicUrl, error: null };
    } catch (error) {
      console.error('Erro ao fazer upload da imagem:', error);
      return { url: null, error };
    }
  }

  // Upload de documento para Supabase Storage
  async uploadProductDocument(file: File, productId: string): Promise<{ url: string | null, error: any }> {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${productId}/${Date.now()}.${fileExt}`;

      const { data, error } = await supabase.storage
        .from('product-documents')
        .upload(fileName, file);

      if (error) {
        return { url: null, error };
      }

      const { data: { publicUrl } } = supabase.storage
        .from('product-documents')
        .getPublicUrl(data.path);

      return { url: publicUrl, error: null };
    } catch (error) {
      console.error('Erro ao fazer upload do documento:', error);
      return { url: null, error };
    }
  }

  // Obter categorias únicas da empresa
  async getCompanyCategories(companyId: string): Promise<{ categories: string[], error: any }> {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('category')
        .eq('company_id', companyId)
        .eq('is_active', true)
        .not('category', 'is', null);

      if (error) {
        return { categories: [], error };
      }

      const categories = [...new Set(data.map(item => item.category).filter(Boolean))];
      return { categories, error: null };
    } catch (error) {
      console.error('Erro ao buscar categorias:', error);
      return { categories: [], error };
    }
  }

  // Obter categorias da empresa do usuário autenticado
  async getCurrentCompanyCategories(): Promise<{ categories: string[], error: any }> {
    try {
      const companyId = await this.getUserCompanyId();
      if (!companyId) {
        throw new Error('Empresa não encontrada para o usuário');
      }
      return await this.getCompanyCategories(companyId);
    } catch (error) {
      console.error('Erro ao buscar categorias da empresa atual:', error);
      return { categories: [], error };
    }
  }

  // Obter subcategorias únicas por categoria
  async getSubcategoriesByCategory(companyId: string, category: string): Promise<{ subcategories: string[], error: any }> {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('subcategory')
        .eq('company_id', companyId)
        .eq('category', category)
        .eq('is_active', true)
        .not('subcategory', 'is', null);

      if (error) {
        return { subcategories: [], error };
      }

      const subcategories = [...new Set(data.map(item => item.subcategory).filter(Boolean))];
      return { subcategories, error: null };
    } catch (error) {
      console.error('Erro ao buscar subcategorias:', error);
      return { subcategories: [], error };
    }
  }
}

export const productService = new ProductService();