// Sistema de alertas baseado nos dados do backend
interface SmartAlert {
  type: 'plan_limit' | 'product_expiry' | 'low_scans' | 'security';
  severity: 'info' | 'warning' | 'error';
  message: string;
  actionRequired: boolean;
  actionUrl?: string;
}