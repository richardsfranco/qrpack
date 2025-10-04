import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, Mail, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { authHelpers } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

export default function Register() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast({
        title: t('passwordMismatch'),
        description: t('passwordMismatchMessage'),
        variant: "destructive"
      });
      return;
    }

    if (formData.password.length < 6) {
      toast({
        title: 'Senha muito curta',
        description: 'A senha deve ter pelo menos 6 caracteres',
        variant: "destructive"
      });
      return;
    }
    
    setLoading(true);
    
    try {
      // Criar usuário no Supabase
      const { data, error } = await authHelpers.signUp(formData.email, formData.password, {
        full_name: '',
        company_name: '',
        registration_step: 'company_setup'
      });
      
      if (error) {
        console.error('Erro no registro:', error);
        toast({
          title: 'Erro no cadastro',
          description: error.message === 'User already registered' 
            ? 'Este email já está cadastrado. Tente fazer login.'
            : 'Erro ao criar conta. Tente novamente.',
          variant: "destructive"
        });
        return;
      }
      
      if (data.user) {
        // Se o usuário foi criado com sucesso, fazer login automaticamente
        const loginSuccess = await login(formData.email, formData.password);
        
        if (loginSuccess) {
          toast({
            title: t('accountCreated'),
            description: t('redirectingToSetup'),
          });
          navigate('/company-setup');
        } else {
          toast({
            title: 'Conta criada',
            description: 'Conta criada com sucesso! Faça login para continuar.',
          });
          navigate('/');
        }
      }
      
    } catch (error: any) {
      console.error('Erro durante o registro:', error);
      toast({
        title: 'Erro no cadastro',
        description: 'Erro inesperado. Tente novamente.',
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };
  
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
            className="inline-flex items-center justify-center bg-gradient-primary p-3 rounded-2xl mb-4 shadow-glow"
          >
            <Package className="h-10 w-10 text-primary-foreground" />
          </motion.div>
          <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            qrPack
          </h1>
          <p className="text-muted-foreground mt-2">
            Crie sua conta empresarial
          </p>
        </div>
        
        <Card className="p-6 shadow-lg bg-card/95 backdrop-blur">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{t('email')}</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="empresa@exemplo.com"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">{t('password')}</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">{t('confirmPassword')}</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            
            <Button
              type="submit"
              className="w-full bg-gradient-primary hover:opacity-90 transition-opacity"
              disabled={loading}
            >
              {loading ? 'Criando conta...' : t('signUp')}
            </Button>
          </form>
          
          <div className="mt-6 text-center text-sm">
            <span className="text-muted-foreground">{t('alreadyHaveAccount')}</span>{' '}
            <Link to="/" className="text-primary hover:underline font-medium">
              {t('signIn')}
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}