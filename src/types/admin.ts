export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'super_admin' | 'admin' | 'support';
  permissions: AdminPermission[];
  createdAt: string;
  lastLogin?: string;
  isActive: boolean;
}

export interface AdminPermission {
  resource: 'users' | 'companies' | 'products' | 'qr_codes' | 'analytics' | 'system';
  actions: ('read' | 'write' | 'delete' | 'manage')[];
}

export interface SystemStats {
  totalUsers: number;
  totalCompanies: number;
  totalProducts: number;
  totalQRCodes: number;
  activeUsers: number;
  qrScansToday: number;
  qrScansThisMonth: number;
  planDistribution: PlanStats[];
  recentActivity: ActivityLog[];
}

export interface PlanStats {
  plan: 'starter' | 'basic' | 'pro' | 'enterprise';
  count: number;
  percentage: number;
  revenue: number;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userEmail: string;
  action: string;
  resource: string;
  details: string;
  timestamp: string;
  ipAddress?: string;
}

export interface QRCodeConfig {
  id: string;
  baseUrl: string;
  isActive: boolean;
  description: string;
  createdBy: string;
  createdAt: string;
  usageCount: number;
}

export interface UserManagement {
  id: string;
  email: string;
  companyName: string;
  plan: 'starter' | 'basic' | 'pro' | 'enterprise';
  status: 'active' | 'suspended' | 'pending';
  productsCount: number;
  qrCodesCount: number;
  lastActivity: string;
  createdAt: string;
  totalRevenue: number;
}

export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  newUsersThisMonth: number;
  usersByPlan: {
    starter: number;
    basic: number;
    pro: number;
    enterprise: number;
  };
  usersByCountry: { [country: string]: number };
}

export interface SystemStats {
  totalQRCodes: number;
  qrCodesScannedToday: number;
  qrCodesScannedThisMonth: number;
  totalProducts: number;
  activeCompanies: number;
  systemHealth: {
    status: 'healthy' | 'warning' | 'critical';
    uptime: string;
    responseTime: number;
  };
}

export interface QRCodeRedirection {
  id: string;
  originalUrl: string;
  redirectUrl: string;
  companyId?: string;
  isGlobal: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  description?: string;
}

export interface CompanyWithStats extends Company {
  stats: {
    totalProducts: number;
    totalQRCodes: number;
    qrScansThisMonth: number;
    lastActivity: string;
  };
}

export interface AdminDashboardData {
  userStats: UserStats;
  systemStats: SystemStats;
  recentActivity: ActivityLog[];
  topCompanies: CompanyWithStats[];
  qrRedirections: QRCodeRedirection[];
}

export interface ActivityLog {
  id: string;
  type: 'user_created' | 'company_created' | 'qr_generated' | 'qr_scanned' | 'url_redirected' | 'system_error';
  description: string;
  userId?: string;
  companyId?: string;
  metadata?: Record<string, unknown>;
  timestamp: string;
}