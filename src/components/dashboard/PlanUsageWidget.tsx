// Widget para mostrar uso atual vs limites do plano
interface PlanUsageProps {
  currentUsage: {
    products: number;
    qrCodes: number;
    monthlyScans: number;
    storageUsed: number;
  };
  planLimits: {
    maxProducts: number;
    maxQRCodes: number;
    maxMonthlyScans: number;
    maxStorageMB: number;
  };
}