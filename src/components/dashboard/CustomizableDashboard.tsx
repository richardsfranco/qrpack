// Dashboard com widgets que o usuário pode reorganizar
interface DashboardWidget {
  id: string;
  type: 'analytics' | 'products' | 'qr-codes' | 'plan-usage' | 'activity';
  position: { x: number; y: number; w: number; h: number };
  isVisible: boolean;
}