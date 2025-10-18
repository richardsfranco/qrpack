import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, Mail, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/common/Logo';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

export default function Login() {
  const { t } = useTranslation(['login', 'common']);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast({
        title: t('common:error'),
        description: t('login:fillAllFields'),
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    
    try {
      await login(email, password);

      toast({
        title: t('login:signInSuccess'),
        description: t('login:welcomeBack'),
      });
      // Rely on isAuthenticated && !authLoading Navigate to redirect
    } catch (error: any) {
      console.error('Erro no login:', error);
      toast({
        title: t('common:error'),
        description: error.message || t('login:invalidCredentials'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Se já estiver autenticado e auth finalizou, redireciona para o dashboard
  if (isAuthenticated && !authLoading) {
    return <Navigate to="/dashboard" replace />;
  }
  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="mb-4"
          >
            <Logo size="5xl" showText={false} variant="vertical" className="justify-center" />
          </motion.div>
          <p className="text-muted-foreground mt-2">
            {t('common:packagingManagementSystem')}
          </p>
        </div>
        
        <Card className="p-6 shadow-lg bg-card/95 backdrop-blur">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{t('login:email')}</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder={t('common:emailPlaceholder')}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                  disabled={loading}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">{t('login:password')}</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  required
                  disabled={loading}
                />
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <Link
                to="/forgot-password"
                className="text-sm text-primary hover:underline"
              >
                {t('login:forgotPassword')}
              </Link>
            </div>
            
            <Button
              type="submit"
              className="w-full bg-gradient-primary hover:opacity-90 transition-opacity"
              disabled={loading}
            >
              {loading ? t('common:loading') : t('login:signIn')}
            </Button>
          </form>
          
          <div className="mt-6 text-center text-sm">
            <span className="text-muted-foreground">{t('login:dontHaveAccount')}</span>{' '}
            <Link to="/register" className="text-primary hover:underline font-medium">
              {t('login:signUp')}
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}