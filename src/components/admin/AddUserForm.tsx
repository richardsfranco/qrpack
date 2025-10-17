import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { UserManagement } from '@/types/admin';
import { adminService } from '@/services/adminService';

interface AddUserFormProps {
  onAdd: (user: UserManagement) => void;
}

export function AddUserForm({ onAdd }: AddUserFormProps) {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [plan, setPlan] = useState<'starter' | 'basic' | 'pro' | 'enterprise'>('starter');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validateEmail = (value: string) => /\S+@\S+\.\S+/.test(value);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(email)) {
      toast({ title: 'E-mail inválido', description: 'Digite um e-mail válido.', variant: 'destructive' });
      return;
    }
    if (!companyName.trim()) {
      toast({ title: 'Empresa obrigatória', description: 'Informe o nome da empresa.', variant: 'destructive' });
      return;
    }
    if (password.length < 8) {
      toast({ title: 'Senha muito curta', description: 'Use pelo menos 8 caracteres.', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      const createdUser = await adminService.createUser({
        email,
        password,
        name: companyName,
        companyName,
        plan
      });
      onAdd(createdUser);
      setEmail('');
      setCompanyName('');
      setPlan('starter');
      setPassword('');
      toast({ title: 'Usuário criado', description: `Conta criada no Supabase para ${email}.` });
    } catch (err: any) {
      toast({ title: 'Erro ao criar usuário', description: err?.message || 'Não foi possível adicionar o usuário.', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Adicionar Usuário</CardTitle>
        <CardDescription>Crie rapidamente um usuário/empresa e defina o plano.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end" onSubmit={handleSubmit}>
          <div className="md:col-span-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" type="email" placeholder="email@empresa.com" value={email} onChange={(e)=>setEmail(e.target.value)} />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="companyName">Empresa</Label>
            <Input id="companyName" placeholder="Nome da empresa" value={companyName} onChange={(e)=>setCompanyName(e.target.value)} />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="password">Senha</Label>
            <Input id="password" type="password" placeholder="Mínimo de 8 caracteres" value={password} onChange={(e)=>setPassword(e.target.value)} />
          </div>
          <div>
            <Label>Plano</Label>
            <Select value={plan} onValueChange={(v)=>setPlan(v as 'starter'|'basic'|'pro'|'enterprise')}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o plano" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="starter">Starter</SelectItem>
                <SelectItem value="basic">Basic</SelectItem>
                <SelectItem value="pro">Pro</SelectItem>
                <SelectItem value="enterprise">Enterprise</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="md:col-span-1">
            <Button type="submit" disabled={submitting} className="w-full">
              Adicionar Usuário
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}