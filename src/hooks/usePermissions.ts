import { useAuth } from '@/contexts/AuthContext';

export function usePermissions() {
  const { user, checkPermission } = useAuth();

  const can = (resource: string, action: string): boolean => {
    return checkPermission(resource, action);
  };

  const canManageUsers = () => can('users', 'manage');
  const canViewUsers = () => can('users', 'read');
  const canEditUsers = () => can('users', 'write');
  const canDeleteUsers = () => can('users', 'delete');

  const canManageCompanies = () => can('companies', 'manage');
  const canViewCompanies = () => can('companies', 'read');
  const canEditCompanies = () => can('companies', 'write');

  const canManageProducts = () => can('products', 'manage');
  const canViewProducts = () => can('products', 'read');

  const canManageQRCodes = () => can('qr_codes', 'manage');
  const canViewQRCodes = () => can('qr_codes', 'read');
  const canEditQRCodes = () => can('qr_codes', 'write');

  const canViewAnalytics = () => can('analytics', 'read');
  const canManageAnalytics = () => can('analytics', 'manage');

  const canManageSystem = () => can('system', 'manage');
  const canViewSystem = () => can('system', 'read');

  const isSuperAdmin = () => user?.role === 'super_admin';
  const isAdmin = () => user?.role === 'admin' || user?.role === 'super_admin';
  const isSupport = () => user?.role === 'support';

  return {
    can,
    canManageUsers,
    canViewUsers,
    canEditUsers,
    canDeleteUsers,
    canManageCompanies,
    canViewCompanies,
    canEditCompanies,
    canManageProducts,
    canViewProducts,
    canManageQRCodes,
    canViewQRCodes,
    canEditQRCodes,
    canViewAnalytics,
    canManageAnalytics,
    canManageSystem,
    canViewSystem,
    isSuperAdmin,
    isAdmin,
    isSupport,
    user
  };
}