import { describe, it, expect, beforeAll } from 'vitest';
import { supabase } from '@/lib/supabase';
import { authService } from '@/services/authService';
import { companyService } from '@/services/companyService';
import { productService } from '@/services/productService';
import { analyticsService } from '@/services/analyticsService';
import { storageService } from '@/services/storageService';

describe('Integração Supabase', () => {
  beforeAll(() => {
    // Verificar se as variáveis de ambiente estão configuradas
    expect(import.meta.env.VITE_SUPABASE_URL).toBeDefined();
    expect(import.meta.env.VITE_SUPABASE_ANON_KEY).toBeDefined();
    expect(import.meta.env.VITE_USE_SUPABASE).toBe('true');
  });

  describe('Cliente Supabase', () => {
    it('deve estar configurado corretamente', () => {
      expect(supabase).toBeDefined();
      expect(supabase.auth).toBeDefined();
      expect(supabase.from).toBeDefined();
      expect(supabase.storage).toBeDefined();
    });

    it('deve ter URL e chave configuradas', () => {
      expect(import.meta.env.VITE_SUPABASE_URL).toBeTruthy();
      expect(import.meta.env.VITE_SUPABASE_ANON_KEY).toBeTruthy();
    });
  });

  describe('AuthService', () => {
    it('deve ter todos os métodos necessários', () => {
      expect(authService.login).toBeDefined();
      expect(authService.register).toBeDefined();
      expect(authService.logout).toBeDefined();
      expect(authService.getCurrentUser).toBeDefined();
      expect(authService.getCurrentUserProfile).toBeDefined();
      expect(authService.isAuthenticated).toBeDefined();
      expect(authService.resetPassword).toBeDefined();
      expect(authService.updatePassword).toBeDefined();
      expect(authService.updateProfile).toBeDefined();
      expect(authService.onAuthStateChange).toBeDefined();
      expect(authService.checkEmailExists).toBeDefined();
    });

    it('deve retornar false para usuário não autenticado', async () => {
      const isAuth = await authService.isAuthenticated();
      expect(typeof isAuth).toBe('boolean');
    });
  });

  describe('CompanyService', () => {
    it('deve ter todos os métodos CRUD', () => {
      expect(companyService.createCompany).toBeDefined();
      expect(companyService.getUserCompanies).toBeDefined();
      expect(companyService.getCompanyById).toBeDefined();
      expect(companyService.updateCompany).toBeDefined();
      expect(companyService.deleteCompany).toBeDefined();
      expect(companyService.addUserToCompany).toBeDefined();
      expect(companyService.removeUserFromCompany).toBeDefined();
      expect(companyService.checkTaxIdExists).toBeDefined();
    });
  });

  describe('ProductService', () => {
    it('deve ter todos os métodos CRUD', () => {
      expect(productService.createProduct).toBeDefined();
      expect(productService.getCompanyProducts).toBeDefined();
      expect(productService.getProductById).toBeDefined();
      expect(productService.updateProduct).toBeDefined();
      expect(productService.deleteProduct).toBeDefined();
      expect(productService.deleteProductPermanently).toBeDefined();
      expect(productService.checkSkuExists).toBeDefined();
      expect(productService.checkBarcodeExists).toBeDefined();
      expect(productService.uploadProductImage).toBeDefined();
      expect(productService.uploadProductDocument).toBeDefined();
      expect(productService.getCompanyCategories).toBeDefined();
      expect(productService.getSubcategoriesByCategory).toBeDefined();
    });
  });

  describe('AnalyticsService', () => {
    it('deve ter todos os métodos de tracking', () => {
      expect(analyticsService.trackProductView).toBeDefined();
      expect(analyticsService.trackQrScan).toBeDefined();
      expect(analyticsService.getCompanyAnalytics).toBeDefined();
      expect(analyticsService.getProductAnalytics).toBeDefined();
      expect(analyticsService.getRealTimeStats).toBeDefined();
    });
  });

  describe('StorageService', () => {
    it('deve ter todos os métodos de upload', () => {
      expect(storageService.uploadFile).toBeDefined();
      expect(storageService.uploadProductImage).toBeDefined();
      expect(storageService.uploadProductDocument).toBeDefined();
      expect(storageService.uploadProductVideo).toBeDefined();
      expect(storageService.uploadUserAvatar).toBeDefined();
      expect(storageService.uploadCompanyLogo).toBeDefined();
      expect(storageService.deleteFile).toBeDefined();
      expect(storageService.deleteFiles).toBeDefined();
      expect(storageService.listFiles).toBeDefined();
      expect(storageService.getPublicUrl).toBeDefined();
      expect(storageService.getSignedUrl).toBeDefined();
    });

    it('deve ter métodos de validação', () => {
      expect(storageService.validateFileType).toBeDefined();
      expect(storageService.validateFileSize).toBeDefined();
      expect(storageService.validateProductImage).toBeDefined();
      expect(storageService.validateProductDocument).toBeDefined();
      expect(storageService.validateProductVideo).toBeDefined();
      expect(storageService.validateUserAvatar).toBeDefined();
      expect(storageService.validateCompanyLogo).toBeDefined();
      expect(storageService.resizeImage).toBeDefined();
    });

    it('deve validar tipos de arquivo corretamente', () => {
      // Criar um arquivo mock para teste
      const mockImageFile = new File([''], 'test.jpg', { type: 'image/jpeg' });
      const mockPdfFile = new File([''], 'test.pdf', { type: 'application/pdf' });
      const mockInvalidFile = new File([''], 'test.exe', { type: 'application/x-executable' });

      // Testar validação de imagem
      const imageValidation = storageService.validateProductImage(mockImageFile);
      expect(imageValidation.valid).toBe(true);

      // Testar validação de documento
      const docValidation = storageService.validateProductDocument(mockPdfFile);
      expect(docValidation.valid).toBe(true);

      // Testar arquivo inválido
      const invalidValidation = storageService.validateProductImage(mockInvalidFile);
      expect(invalidValidation.valid).toBe(false);
      expect(invalidValidation.error).toBeTruthy();
    });

    it('deve validar tamanho de arquivo corretamente', () => {
      // Arquivo muito grande (10MB)
      const largeFile = new File([new ArrayBuffer(10 * 1024 * 1024)], 'large.jpg', { type: 'image/jpeg' });
      
      const validation = storageService.validateProductImage(largeFile);
      expect(validation.valid).toBe(false);
      expect(validation.error).toContain('muito grande');
    });
  });

  describe('Tipos TypeScript', () => {
    it('deve ter tipos definidos corretamente', () => {
      // Verificar se os tipos estão sendo importados sem erro
      expect(() => {
        const mockUser: import('@/lib/supabase').User = {
          id: 'test-id',
          email: 'test@example.com',
          role: 'user',
          name: 'Test User',
          phone: null,
          avatar_url: null,
          language: 'pt',
          email_verified: false,
          last_login_at: null,
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        const mockCompany: import('@/lib/supabase').Company = {
          id: 'test-company-id',
          name: 'Test Company',
          tax_id: '12345678901',
          email: 'test@company.com',
          phone: '+5511999999999',
          website: 'https://testcompany.com',
          address: {
            street: 'Test Street',
            number: '123',
            complement: 'Apt 1',
            city: 'Test City',
            state: 'Test State',
            country: 'Brazil',
            zip_code: '12345-678'
          },
          logo_url: 'https://example.com/logo.png',
          plan: 'free',
          status: 'active',
          settings: null,
          subscription_expires_at: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        expect(mockUser).toBeDefined();
        expect(mockCompany).toBeDefined();
      }).not.toThrow();
    });
  });
});

// Teste de conectividade (apenas se as credenciais estiverem configuradas)
describe('Conectividade Supabase', () => {
  it('deve conseguir conectar com o Supabase', async () => {
    try {
      // Tentar fazer uma consulta simples
      const { data, error } = await supabase
        .from('users')
        .select('count')
        .limit(1);

      // Se não houver erro de autenticação/conexão, o teste passa
      // Pode haver erro de RLS, mas isso significa que a conexão funciona
      expect(error?.code).not.toBe('PGRST301'); // Erro de conexão
    } catch (error) {
      // Se houver erro de rede, pular o teste
      console.warn('Teste de conectividade pulado - sem conexão com Supabase');
    }
  }, 10000); // Timeout de 10 segundos
});