import { supabase } from '@/lib/supabase';
import type { 
  ProductView, 
  ProductViewInsert, 
  QrScan, 
  QrScanInsert 
} from '@/lib/supabase';

export interface AnalyticsData {
  totalViews: number;
  totalScans: number;
  uniqueUsers: number;
  topProducts: Array<{
    productId: string;
    productName: string;
    views: number;
    scans: number;
  }>;
  viewsByDate: Array<{
    date: string;
    views: number;
    scans: number;
  }>;
  locationStats: Array<{
    country: string;
    city?: string;
    views: number;
    scans: number;
  }>;
  deviceStats: {
    mobile: number;
    desktop: number;
    tablet: number;
  };
}

export interface ViewData {
  productId: string;
  userId?: string;
  sessionId?: string;
  userAgent?: string;
  ipAddress?: string;
  country?: string;
  city?: string;
  referrer?: string;
  metadata?: Record<string, any>;
}

export interface ScanData {
  productId: string;
  userId?: string;
  sessionId?: string;
  userAgent?: string;
  ipAddress?: string;
  country?: string;
  city?: string;
  scanMethod?: 'qr_code' | 'barcode' | 'nfc' | 'manual';
  metadata?: Record<string, any>;
}

class AnalyticsService {
  // Registrar visualização de produto
  async trackProductView(data: ViewData): Promise<{ error: any }> {
    try {
      const viewData: ProductViewInsert = {
        product_id: data.productId,
        user_id: data.userId,
        session_id: data.sessionId,
        user_agent: data.userAgent,
        ip_address: data.ipAddress,
        country: data.country,
        city: data.city,
        referrer: data.referrer,
        metadata: data.metadata || {}
      };

      const { error } = await supabase
        .from('product_views')
        .insert(viewData);

      return { error };
    } catch (error) {
      console.error('Erro ao registrar visualização:', error);
      return { error };
    }
  }

  // Registrar escaneamento de QR code
  async trackQrScan(data: ScanData): Promise<{ error: any }> {
    try {
      const scanData: QrScanInsert = {
        product_id: data.productId,
        user_id: data.userId,
        session_id: data.sessionId,
        user_agent: data.userAgent,
        ip_address: data.ipAddress,
        country: data.country,
        city: data.city,
        scan_method: data.scanMethod || 'qr_code',
        metadata: data.metadata || {}
      };

      const { error } = await supabase
        .from('qr_scans')
        .insert(scanData);

      return { error };
    } catch (error) {
      console.error('Erro ao registrar escaneamento:', error);
      return { error };
    }
  }

  // Obter analytics de uma empresa
  async getCompanyAnalytics(
    companyId: string, 
    dateRange?: { start: string; end: string }
  ): Promise<{ analytics: AnalyticsData | null, error: any }> {
    try {
      const startDate = dateRange?.start || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const endDate = dateRange?.end || new Date().toISOString();

      // Buscar visualizações
      const { data: views, error: viewsError } = await supabase
        .from('product_views')
        .select(`
          *,
          products!inner (
            id,
            name,
            company_id
          )
        `)
        .eq('products.company_id', companyId)
        .gte('created_at', startDate)
        .lte('created_at', endDate);

      if (viewsError) {
        return { analytics: null, error: viewsError };
      }

      // Buscar escaneamentos
      const { data: scans, error: scansError } = await supabase
        .from('qr_scans')
        .select(`
          *,
          products!inner (
            id,
            name,
            company_id
          )
        `)
        .eq('products.company_id', companyId)
        .gte('created_at', startDate)
        .lte('created_at', endDate);

      if (scansError) {
        return { analytics: null, error: scansError };
      }

      // Processar dados
      const analytics = this.processAnalyticsData(views || [], scans || []);
      
      return { analytics, error: null };
    } catch (error) {
      console.error('Erro ao buscar analytics:', error);
      return { analytics: null, error };
    }
  }

  // Obter analytics de um produto específico
  async getProductAnalytics(
    productId: string,
    dateRange?: { start: string; end: string }
  ): Promise<{ analytics: Partial<AnalyticsData> | null, error: any }> {
    try {
      const startDate = dateRange?.start || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const endDate = dateRange?.end || new Date().toISOString();

      // Buscar visualizações do produto
      const { data: views, error: viewsError } = await supabase
        .from('product_views')
        .select('*')
        .eq('product_id', productId)
        .gte('created_at', startDate)
        .lte('created_at', endDate);

      if (viewsError) {
        return { analytics: null, error: viewsError };
      }

      // Buscar escaneamentos do produto
      const { data: scans, error: scansError } = await supabase
        .from('qr_scans')
        .select('*')
        .eq('product_id', productId)
        .gte('created_at', startDate)
        .lte('created_at', endDate);

      if (scansError) {
        return { analytics: null, error: scansError };
      }

      // Processar dados específicos do produto
      const analytics = this.processProductAnalyticsData(views || [], scans || []);
      
      return { analytics, error: null };
    } catch (error) {
      console.error('Erro ao buscar analytics do produto:', error);
      return { analytics: null, error };
    }
  }

  // Processar dados de analytics da empresa
  private processAnalyticsData(views: any[], scans: any[]): AnalyticsData {
    const totalViews = views.length;
    const totalScans = scans.length;
    
    // Usuários únicos (baseado em user_id ou session_id)
    const uniqueUserIds = new Set([
      ...views.map(v => v.user_id || v.session_id).filter(Boolean),
      ...scans.map(s => s.user_id || s.session_id).filter(Boolean)
    ]);
    const uniqueUsers = uniqueUserIds.size;

    // Top produtos
    const productStats = new Map<string, { name: string; views: number; scans: number }>();
    
    views.forEach(view => {
      const productId = view.product_id;
      const productName = view.products?.name || 'Produto sem nome';
      
      if (!productStats.has(productId)) {
        productStats.set(productId, { name: productName, views: 0, scans: 0 });
      }
      productStats.get(productId)!.views++;
    });

    scans.forEach(scan => {
      const productId = scan.product_id;
      const productName = scan.products?.name || 'Produto sem nome';
      
      if (!productStats.has(productId)) {
        productStats.set(productId, { name: productName, views: 0, scans: 0 });
      }
      productStats.get(productId)!.scans++;
    });

    const topProducts = Array.from(productStats.entries())
      .map(([productId, stats]) => ({
        productId,
        productName: stats.name,
        views: stats.views,
        scans: stats.scans
      }))
      .sort((a, b) => (b.views + b.scans) - (a.views + a.scans))
      .slice(0, 10);

    // Views por data
    const dateStats = new Map<string, { views: number; scans: number }>();
    
    views.forEach(view => {
      const date = new Date(view.created_at).toISOString().split('T')[0];
      if (!dateStats.has(date)) {
        dateStats.set(date, { views: 0, scans: 0 });
      }
      dateStats.get(date)!.views++;
    });

    scans.forEach(scan => {
      const date = new Date(scan.created_at).toISOString().split('T')[0];
      if (!dateStats.has(date)) {
        dateStats.set(date, { views: 0, scans: 0 });
      }
      dateStats.get(date)!.scans++;
    });

    const viewsByDate = Array.from(dateStats.entries())
      .map(([date, stats]) => ({
        date,
        views: stats.views,
        scans: stats.scans
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Estatísticas de localização
    const locationStats = new Map<string, { views: number; scans: number }>();
    
    [...views, ...scans].forEach(item => {
      const country = item.country || 'Desconhecido';
      const key = item.city ? `${country}-${item.city}` : country;
      
      if (!locationStats.has(key)) {
        locationStats.set(key, { views: 0, scans: 0 });
      }
      
      if (views.includes(item)) {
        locationStats.get(key)!.views++;
      } else {
        locationStats.get(key)!.scans++;
      }
    });

    const locationStatsArray = Array.from(locationStats.entries())
      .map(([key, stats]) => {
        const [country, city] = key.split('-');
        return {
          country,
          city,
          views: stats.views,
          scans: stats.scans
        };
      })
      .sort((a, b) => (b.views + b.scans) - (a.views + a.scans))
      .slice(0, 10);

    // Estatísticas de dispositivo
    const deviceStats = { mobile: 0, desktop: 0, tablet: 0 };
    
    [...views, ...scans].forEach(item => {
      const userAgent = item.user_agent?.toLowerCase() || '';
      
      if (userAgent.includes('mobile') || userAgent.includes('android') || userAgent.includes('iphone')) {
        deviceStats.mobile++;
      } else if (userAgent.includes('tablet') || userAgent.includes('ipad')) {
        deviceStats.tablet++;
      } else {
        deviceStats.desktop++;
      }
    });

    return {
      totalViews,
      totalScans,
      uniqueUsers,
      topProducts,
      viewsByDate,
      locationStats: locationStatsArray,
      deviceStats
    };
  }

  // Processar dados de analytics de produto específico
  private processProductAnalyticsData(views: any[], scans: any[]): Partial<AnalyticsData> {
    const totalViews = views.length;
    const totalScans = scans.length;
    
    const uniqueUserIds = new Set([
      ...views.map(v => v.user_id || v.session_id).filter(Boolean),
      ...scans.map(s => s.user_id || s.session_id).filter(Boolean)
    ]);
    const uniqueUsers = uniqueUserIds.size;

    // Views por data
    const dateStats = new Map<string, { views: number; scans: number }>();
    
    views.forEach(view => {
      const date = new Date(view.created_at).toISOString().split('T')[0];
      if (!dateStats.has(date)) {
        dateStats.set(date, { views: 0, scans: 0 });
      }
      dateStats.get(date)!.views++;
    });

    scans.forEach(scan => {
      const date = new Date(scan.created_at).toISOString().split('T')[0];
      if (!dateStats.has(date)) {
        dateStats.set(date, { views: 0, scans: 0 });
      }
      dateStats.get(date)!.scans++;
    });

    const viewsByDate = Array.from(dateStats.entries())
      .map(([date, stats]) => ({
        date,
        views: stats.views,
        scans: stats.scans
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      totalViews,
      totalScans,
      uniqueUsers,
      viewsByDate
    };
  }

  // Obter estatísticas em tempo real
  async getRealTimeStats(companyId: string): Promise<{ stats: any, error: any }> {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      // Views de hoje
      const { data: todayViews, error: viewsError } = await supabase
        .from('product_views')
        .select(`
          id,
          products!inner (company_id)
        `)
        .eq('products.company_id', companyId)
        .gte('created_at', `${today}T00:00:00.000Z`)
        .lte('created_at', `${today}T23:59:59.999Z`);

      if (viewsError) {
        return { stats: null, error: viewsError };
      }

      // Scans de hoje
      const { data: todayScans, error: scansError } = await supabase
        .from('qr_scans')
        .select(`
          id,
          products!inner (company_id)
        `)
        .eq('products.company_id', companyId)
        .gte('created_at', `${today}T00:00:00.000Z`)
        .lte('created_at', `${today}T23:59:59.999Z`);

      if (scansError) {
        return { stats: null, error: scansError };
      }

      const stats = {
        todayViews: todayViews?.length || 0,
        todayScans: todayScans?.length || 0,
        lastUpdated: new Date().toISOString()
      };

      return { stats, error: null };
    } catch (error) {
      console.error('Erro ao buscar estatísticas em tempo real:', error);
      return { stats: null, error };
    }
  }
}

export const analyticsService = new AnalyticsService();