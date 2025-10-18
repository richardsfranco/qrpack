import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, AlertTriangle } from 'lucide-react';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: 'super_admin' | 'admin' | 'support';
  requiredPermission?: {
    resource: string;
    action: string;
  };
  redirectTo?: string;
}

export function ProtectedRoute({ 
  children, 
  requiredRole, 
  requiredPermission,
  redirectTo = '/admin/login',
}: ProtectedRouteProps) {
  const { isAuthenticated, user, checkPermission, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  // Verificar role necessário
  if (requiredRole) {
    const roleHierarchy = {
      'support': 1,
      'admin': 2,
      'super_admin': 3
    };

    const userRoleLevel = roleHierarchy[user?.role || 'support'];
    const requiredRoleLevel = roleHierarchy[requiredRole];

    if (userRoleLevel < requiredRoleLevel) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4">
          <Card className="max-w-md">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
                <Shield className="h-6 w-6 text-red-600" />
              </div>
              <CardTitle className="text-red-600">Acesso Negado</CardTitle>
              <CardDescription>
                Você não tem permissão para acessar esta área.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-sm text-muted-foreground mb-4">
                Role necessário: <strong>{requiredRole}</strong><br />
                Seu role: <strong>{user?.role}</strong>
              </p>
              <button 
                onClick={() => window.history.back()}
                className="text-primary hover:underline"
              >
                Voltar
              </button>
            </CardContent>
          </Card>
        </div>
      );
    }
  }

  // Verificar permissão específica
  if (requiredPermission) {
    const hasPermission = checkPermission(
      requiredPermission.resource, 
      requiredPermission.action
    );

    if (!hasPermission) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4">
          <Card className="max-w-md">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-orange-600" />
              </div>
              <CardTitle className="text-orange-600">Permissão Insuficiente</CardTitle>
              <CardDescription>
                Você não tem permissão para realizar esta ação.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-sm text-muted-foreground mb-4">
                Recurso: <strong>{requiredPermission.resource}</strong><br />
                Ação: <strong>{requiredPermission.action}</strong>
              </p>
              <button 
                onClick={() => window.history.back()}
                className="text-primary hover:underline"
              >
                Voltar
              </button>
            </CardContent>
          </Card>
        </div>
      );
    }
  }

  return <>{children}</>;
}
