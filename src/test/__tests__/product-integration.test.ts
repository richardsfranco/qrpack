import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { productService } from '@/services/productService';
import { supabase } from '@/lib/supabase';

// Mock do Supabase
vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getUser: vi.fn()
    },
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      neq: vi.fn().mockReturnThis(),
      or: vi.fn().mockReturnThis(),
      not: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      range: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      single: vi.fn(),
      maybeSingle: vi.fn()
    })),
    storage: {
      from: vi.fn(() => ({
        upload: vi.fn(),
        getPublicUrl: vi.fn()
      }))
    }
  }
}));

// Mock dos dados de teste
const mockUser = {
  id: 'user-123',
  email: 'test@example.com'
};

const mockCompany = {
  id: 'company-123',
  name: 'Empresa Teste',
  user_id: 'user-123'
};

const mockProductData = {
  name: 'Produto Teste Integração',
  description: 'Descrição do produto de teste',
  sku: 'SKU-INT-001',
  barcode: '1234567890123',
  category: 'food',
  subcategory: 'snacks',
  weight: 150,
  company_id: 'company-123'
};

const mockTranslations = [
  {
    language: 'pt',
    name: 'Produto Teste Integração',
    description: 'Descrição do produto de teste'
  },
  {
    language: 'en',
    name: 'Integration Test Product',
    description: 'Test product description'
  },
  {
    language: 'es',
    name: 'Producto de Prueba de Integración',
    description: 'Descripción del producto de prueba'
  }
];

describe('Product Integration Tests', () => {
  let mockQuery: any;
  let mockInsert: any;
  let mockUpdate: any;
  let mockDelete: any;
  let mockSelect: any;

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Setup mocks para queries
    mockQuery = {
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      neq: vi.fn().mockReturnThis(),
      like: vi.fn().mockReturnThis(),
      ilike: vi.fn().mockReturnThis(),
      single: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockReturnThis()
    };
    
    mockSelect = mockQuery.select;
    mockInsert = mockQuery.insert;
    mockUpdate = mockQuery.update;
    mockDelete = mockQuery.delete;

    // Mock da autenticação
    (supabase.auth.getUser as any).mockResolvedValue({
      data: { user: mockUser },
      error: null
    });
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('Fluxo completo de produto', () => {
    it('deve criar um produto com traduções', async () => {
      // Mock para buscar empresa do usuário
      mockQuery.single.mockResolvedValueOnce({
        data: mockCompany,
        error: null
      });

      // Mock para verificar SKU único
      mockQuery.maybeSingle.mockResolvedValueOnce({
        data: null,
        error: null
      });

      // Mock para verificar código de barras único
      mockQuery.maybeSingle.mockResolvedValueOnce({
        data: null,
        error: null
      });

      // Mock para inserir produto
      const createdProduct = { id: 'product-123', ...mockProductData };
      mockQuery.select.mockResolvedValueOnce({
        data: [createdProduct],
        error: null
      });

      // Mock para inserir traduções
      mockQuery.select.mockResolvedValueOnce({
        data: mockTranslations.map((t, i) => ({ id: `trans-${i}`, ...t })),
        error: null
      });

      const result = await productService.createProduct(mockProductData);

      expect(result).toBeDefined();
      expect(supabase.from).toHaveBeenCalledWith('companies');
      expect(supabase.from).toHaveBeenCalledWith('products');
      expect(supabase.from).toHaveBeenCalledWith('product_translations');
    });

    it('deve listar produtos com paginação', async () => {
      // Mock para buscar empresa do usuário
      mockQuery.single.mockResolvedValueOnce({
        data: mockCompany,
        error: null
      });

      // Mock para contar produtos
      mockQuery.single.mockResolvedValueOnce({
        data: { count: 25 },
        error: null
      });

      // Mock para buscar produtos
      const mockProducts = [
        { id: 'product-1', name: 'Produto 1', company_id: 'company-123' },
        { id: 'product-2', name: 'Produto 2', company_id: 'company-123' }
      ];
      mockQuery.select.mockResolvedValueOnce({
        data: mockProducts,
        error: null
      });

      const result = await productService.getProducts({
        page: 1,
        limit: 10,
        search: '',
        category: ''
      });

      expect(result).toBeDefined();
      expect(result.products).toHaveLength(2);
      expect(result.totalCount).toBe(25);
      expect(result.totalPages).toBe(3);
      expect(mockQuery.range).toHaveBeenCalledWith(0, 9);
    });

    it('deve buscar produto por ID com traduções', async () => {
      const productId = 'product-123';
      const mockProductWithTranslations = {
        id: productId,
        ...mockProductData,
        product_translations: mockTranslations
      };

      mockQuery.single.mockResolvedValueOnce({
        data: mockProductWithTranslations,
        error: null
      });

      const result = await productService.getProductById(productId);

      expect(result).toBeDefined();
      expect(result.product).toBeDefined();
      expect(result.product?.id).toBe(productId);
      expect(result.product?.translations).toHaveLength(3);
      expect(mockQuery.eq).toHaveBeenCalledWith('id', productId);
    });

    it('deve atualizar produto existente', async () => {
      const productId = 'product-123';
      const updateData = {
        name: 'Produto Atualizado',
        description: 'Nova descrição',
        weight: 200
      };

      // Mock para atualizar produto
      mockQuery.select.mockResolvedValueOnce({
        data: [{ id: productId, ...updateData }],
        error: null
      });

      const result = await productService.updateProduct(productId, updateData);

      expect(result).toBeDefined();
      expect(mockQuery.update).toHaveBeenCalledWith(updateData);
      expect(mockQuery.eq).toHaveBeenCalledWith('id', productId);
    });

    it('deve excluir produto (soft delete)', async () => {
      const productId = 'product-123';

      mockQuery.select.mockResolvedValueOnce({
        data: [{ id: productId, deleted_at: new Date().toISOString() }],
        error: null
      });

      const result = await productService.deleteProduct(productId);

      expect(result).toBeDefined();
      expect(mockQuery.update).toHaveBeenCalledWith({
        deleted_at: expect.any(String)
      });
      expect(mockQuery.eq).toHaveBeenCalledWith('id', productId);
    });
  });

  describe('Validações de negócio', () => {
    it('deve validar SKU único', async () => {
      // Mock para produto existente com mesmo SKU
      mockQuery.single.mockResolvedValueOnce({
        data: { id: 'other-product', sku: 'SKU-EXISTENTE' },
        error: null
      });

      const exists = await productService.checkSkuExists('SKU-EXISTENTE', 'company-123');

      expect(exists).toBe(true);
      expect(mockQuery.eq).toHaveBeenCalledWith('sku', 'SKU-EXISTENTE');
      expect(mockQuery.eq).toHaveBeenCalledWith('company_id', 'company-123');
    });

    it('deve validar código de barras único', async () => {
      // Mock para produto existente com mesmo código de barras
      mockQuery.single.mockResolvedValueOnce({
        data: { id: 'other-product', barcode: '1234567890' },
        error: null
      });

      const exists = await productService.checkBarcodeExists('1234567890', 'company-123');

      expect(exists).toBe(true);
      expect(mockQuery.eq).toHaveBeenCalledWith('barcode', '1234567890');
      expect(mockQuery.eq).toHaveBeenCalledWith('company_id', 'company-123');
    });

    it('deve retornar false para SKU não existente', async () => {
      mockQuery.single.mockResolvedValueOnce({
        data: null,
        error: { message: 'No rows returned' }
      });

      const exists = await productService.checkSkuExists('SKU-NOVO', 'company-123');

      expect(exists).toBe(false);
    });
  });

  describe('Filtros e busca', () => {
    beforeEach(() => {
      // Mock para buscar empresa do usuário
      mockQuery.single.mockResolvedValueOnce({
        data: mockCompany,
        error: null
      });
    });

    it('deve filtrar produtos por categoria', async () => {
      mockQuery.single.mockResolvedValueOnce({
        data: { count: 5 },
        error: null
      });

      mockQuery.select.mockResolvedValueOnce({
        data: [],
        error: null
      });

      await productService.getProducts({
        page: 1,
        limit: 10,
        search: '',
        category: 'food'
      });

      expect(mockQuery.eq).toHaveBeenCalledWith('category', 'food');
    });

    it('deve buscar produtos por termo', async () => {
      mockQuery.single.mockResolvedValueOnce({
        data: { count: 3 },
        error: null
      });

      mockQuery.select.mockResolvedValueOnce({
        data: [],
        error: null
      });

      await productService.getProducts({
        page: 1,
        limit: 10,
        search: 'chocolate',
        category: ''
      });

      expect(mockQuery.ilike).toHaveBeenCalledWith('name', '%chocolate%');
    });
  });

  describe('Tratamento de erros', () => {
    it('deve tratar erro ao criar produto', async () => {
      mockQuery.single.mockResolvedValueOnce({
        data: null,
        error: { message: 'Empresa não encontrada' }
      });

      await expect(productService.createProduct(mockProductData)).rejects.toThrow();
    });

    it('deve tratar erro ao buscar produtos', async () => {
      mockQuery.single.mockResolvedValueOnce({
        data: mockCompany,
        error: null
      });

      mockQuery.single.mockResolvedValueOnce({
        data: null,
        error: { message: 'Erro na consulta' }
      });

      await expect(productService.getProducts({
        page: 1,
        limit: 10,
        search: '',
        category: ''
      })).rejects.toThrow();
    });

    it('deve tratar produto não encontrado', async () => {
      mockQuery.single.mockResolvedValueOnce({
        data: null,
        error: { message: 'Produto não encontrado' }
      });

      await expect(productService.getProductById('produto-inexistente')).rejects.toThrow();
    });
  });

  describe('Categorias e subcategorias', () => {
    it('deve buscar categorias da empresa', async () => {
      // Mock para buscar empresa do usuário
      mockQuery.single.mockResolvedValueOnce({
        data: mockCompany,
        error: null
      });

      const mockCategories = ['food', 'beverages', 'supplements'];
      mockQuery.select.mockResolvedValueOnce({
        data: mockCategories.map(cat => ({ category: cat })),
        error: null
      });

      const result = await productService.getCompanyCategories('company-123');

      expect(result.categories).toEqual(mockCategories);
      expect(mockQuery.select).toHaveBeenCalledWith('category');
    });

    it('deve buscar subcategorias por categoria', async () => {
      // Mock para buscar empresa do usuário
      mockQuery.single.mockResolvedValueOnce({
        data: mockCompany,
        error: null
      });

      const mockSubcategories = ['snacks', 'cereals', 'dairy'];
      mockQuery.select.mockResolvedValueOnce({
        data: mockSubcategories.map(sub => ({ subcategory: sub })),
        error: null
      });

      const result = await productService.getSubcategoriesByCategory('company-123', 'food');

      expect(result.subcategories).toEqual(mockSubcategories);
      expect(mockQuery.eq).toHaveBeenCalledWith('category', 'food');
    });
  });
});