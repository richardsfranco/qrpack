// Novo componente com métricas avançadas
interface AnalyticsData {
  // Métricas de Produtos
  totalProducts: number;
  activeProducts: number;
  productsByCategory: CategoryStats[];
  
  // Métricas de QR Codes
  totalQRCodes: number;
  qrScansToday: number;
  qrScansThisMonth: number;
  scansByLocation: LocationStats[];
  
  // Métricas de Crescimento
  monthlyGrowth: GrowthStats;
  topPerformingProducts: ProductStats[];
  
  // Métricas de Uso do Plano
  planUsage: PlanUsageStats;
}