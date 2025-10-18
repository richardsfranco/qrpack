import { AdminDashboardData, UserStats, SystemStats, QRCodeRedirection, CompanyWithStats, ActivityLog } from '@/types/admin';
import { Company } from '@/types/company';

export interface UserFilters {
  plan?: 'starter' | 'basic' | 'pro' | 'enterprise';
  country?: string;
  status?: 'active' | 'suspended' | 'pending';
  search?: string;
}

interface SystemConfig {
  qrBaseUrl: string;
  maxFileSize: string;
  allowedFileTypes: string;
}

class AdminService {
  private baseUrl = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:3001/api';

  // Dashboard Data
  async getDashboardData(): Promise<AdminDashboardData> {
    // Simulação de dados - substituir por API real
    return {
      userStats: await this.getUserStats(),
      systemStats: await this.getSystemStats(),
      recentActivity: await this.getRecentActivity(),
      topCompanies: await this.getTopCompanies(),
      qrRedirections: await this.getQRRedirections()
    };
  }

  // User Management
  async getUserStats(): Promise<UserStats> {
    // Simulação - substituir por API real
    return {
      totalUsers: 1247,
      activeUsers: 892,
      newUsersThisMonth: 156,
      usersByPlan: {
        starter: 623,
        basic: 398,
        pro: 187,
        enterprise: 39
      },
      usersByCountry: {
        'BR': 756,
        'US': 234,
        'ES': 123,
        'MX': 89,
        'AR': 45
      }
    };
  }

  async getUsers(page: number = 1, limit: number = 20, filters?: UserFilters) {
    // Simulação - substituir por API real
    const mockUsers = Array.from({ length: limit }, (_, i) => ({
      id: `user-${page}-${i}`,
      email: `user${i}@empresa.com`,
      name: `Empresa ${i}`,
      plan: ['starter', 'basic', 'pro', 'enterprise'][Math.floor(Math.random() * 4)] as 'starter' | 'basic' | 'pro' | 'enterprise',
      country: 'BR',
      createdAt: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
      lastActivity: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      isActive: Math.random() > 0.1
    }));

    return {
      users: mockUsers,
      total: 1247,
      page,
      limit,
      totalPages: Math.ceil(1247 / limit)
    };
  }

  // System Stats
  async getSystemStats(): Promise<SystemStats> {
    return {
      totalQRCodes: 15678,
      qrCodesScannedToday: 234,
      qrCodesScannedThisMonth: 8945,
      totalProducts: 12456,
      activeCompanies: 892,
      systemHealth: {
        status: 'healthy',
        uptime: '99.9%',
        responseTime: 145
      }
    };
  }

  // QR Code Redirections
  async getQRRedirections(): Promise<QRCodeRedirection[]> {
    return [
      {
        id: '1',
        originalUrl: 'https://oldsite.com',
        redirectUrl: 'https://newsite.com',
        isGlobal: true,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: 'admin-1',
        description: 'Migração de domínio principal'
      }
    ];
  }

  async createQRRedirection(data: Omit<QRCodeRedirection, 'id' | 'createdAt' | 'updatedAt'>): Promise<QRCodeRedirection> {
    // Simulação - substituir por API real
    const newRedirection: QRCodeRedirection = {
      ...data,
      id: `redirect-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    return newRedirection;
  }

  async updateQRRedirection(id: string, data: Partial<QRCodeRedirection>): Promise<QRCodeRedirection> {
    // Simulação - substituir por API real
    const existing = await this.getQRRedirections();
    const redirection = existing.find(r => r.id === id);
    if (!redirection) throw new Error('Redirection not found');
    
    return {
      ...redirection,
      ...data,
      updatedAt: new Date().toISOString()
    };
  }

  async deleteQRRedirection(id: string): Promise<void> {
    // Simulação - substituir por API real
    console.log(`Deleting redirection ${id}`);
  }

  // Companies
  async getTopCompanies(): Promise<CompanyWithStats[]> {
    // Simulação - substituir por API real
    return Array.from({ length: 10 }, (_, i) => ({
      id: `company-${i}`,
      name: `Empresa ${i + 1}`,
      taxId: `12.345.678/0001-${i.toString().padStart(2, '0')}`,
      primaryLanguage: 'pt' as const,
      zipCode: '01234-567',
      street: 'Rua Exemplo',
      number: '123',
      city: 'São Paulo',
      state: 'SP',
      country: 'BR',
      contactEmail: `contato@empresa${i}.com`,
      plan: ['starter', 'basic', 'pro', 'enterprise'][Math.floor(Math.random() * 4)] as 'starter' | 'basic' | 'pro' | 'enterprise',
      createdAt: new Date().toISOString(),
      stats: {
        totalProducts: Math.floor(Math.random() * 100) + 10,
        totalQRCodes: Math.floor(Math.random() * 200) + 20,
        qrScansThisMonth: Math.floor(Math.random() * 1000) + 50,
        lastActivity: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
      }
    }));
  }

  // Activity Logs
  async getRecentActivity(): Promise<ActivityLog[]> {
    const activities: ActivityLog[] = [
      {
        id: '1',
        type: 'user_created',
        description: 'Nova empresa cadastrada: Empresa ABC',
        userId: 'user-123',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
      },
      {
        id: '2',
        type: 'qr_generated',
        description: 'QR Code gerado para produto: Produto XYZ',
        companyId: 'company-456',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
      },
      {
        id: '3',
        type: 'url_redirected',
        description: 'URL redirecionada: oldsite.com → newsite.com',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
      }
    ];
    return activities;
  }

  // System Configuration
  async updateSystemConfig(config: Partial<SystemConfig>): Promise<void> {
    // Implementar configurações do sistema
    console.log('Updating system config:', config);
  }

  async getSystemConfig(): Promise<SystemConfig> {
    const env = (import.meta as any).env || {};
    return {
      qrBaseUrl: env.VITE_QR_BASE_URL || '',
      maxFileSize: env.VITE_MAX_FILE_SIZE || '5242880',
      allowedFileTypes: env.VITE_ALLOWED_FILE_TYPES || 'image/jpeg,image/png,image/webp'
    };
  }

  // Create real user via backend API
  async createUser(payload: { email: string; password: string; name: string; companyName?: string; plan?: 'starter' | 'basic' | 'pro' | 'enterprise'; role?: 'user' | 'support' | 'admin' | 'super_admin'; }) {
    const res = await fetch(`${this.baseUrl}/admin/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    let data: any = null;
    try {
      data = await res.json();
    } catch {}
    if (!res.ok) {
      const msg = (data && (data.error || data.message)) || `Erro ${res.status}`;
      throw new Error(msg);
    }
    return data.user;
  }
}

export const adminService = new AdminService();