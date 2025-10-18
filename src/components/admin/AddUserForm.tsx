import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { UserManagement } from '@/types/admin';
import { adminService } from '@/services/adminService';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

interface AddUserFormProps {
  onAdd: (user: UserManagement) => void;
}

const schema = z.object({
  name: z.string().min(2, { message: 'requiredName' }),
  companyName: z.string().min(1, { message: 'requiredCompany' }),
  email: z.string().email({ message: 'invalidEmail' }),
  password: z.string().min(8, { message: 'shortPassword' }),
  confirmPassword: z.string(),
  plan: z.enum(['starter', 'basic', 'pro', 'enterprise']),
  role: z.enum(['user', 'support', 'admin', 'super_admin'], { errorMap: () => ({ message: 'requiredRole' }) }),
}).refine((data) => data.password === data.confirmPassword, {
  path: ['confirmPassword'],
  message: 'passwordMismatch',
});

type FormValues = z.infer<typeof schema>;

export function AddUserForm({ onAdd }: AddUserFormProps) {
  const { t } = useTranslation('admin');
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      companyName: '',
      email: '',
      password: '',
      confirmPassword: '',
      plan: 'starter',
      role: 'user',
    },
    mode: 'onBlur',
  });

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    try {
      const created = await adminService.createUser({
        email: values.email,
        password: values.password,
        name: values.name,
        companyName: values.companyName,
        plan: values.plan,
        role: values.role,
      });

      const mapped: UserManagement = {
        id: created.id,
        email: created.email ?? values.email,
        companyName: created.companyName ?? values.companyName,
        plan: created.plan ?? values.plan,
        status: created.status ?? 'active',
        productsCount: created.productsCount ?? 0,
        qrCodesCount: created.qrCodesCount ?? 0,
        lastActivity: created.lastActivity ?? new Date().toISOString(),
        createdAt: created.createdAt ?? new Date().toISOString(),
        totalRevenue: created.totalRevenue ?? 0,
      };

      onAdd(mapped);
      toast({ title: t('createUser.successTitle'), description: t('createUser.successDescription') });
      form.reset();
    } catch (err: any) {
      toast({ title: t('createUser.errorTitle'), description: err?.message || 'Error', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('createUser.title')}</CardTitle>
        <CardDescription>{t('createUser.description')}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end" onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>{t('createUser.fullName')}</FormLabel>
                  <FormControl>
                    <Input placeholder={t('createUser.placeholderFullName')!} {...field} />
                  </FormControl>
                  <FormMessage>{form.formState.errors.name?.message && t(`createUser.${form.formState.errors.name.message as string}`)}</FormMessage>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="companyName"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>{t('createUser.companyName')}</FormLabel>
                  <FormControl>
                    <Input placeholder={t('createUser.placeholderCompany')!} {...field} />
                  </FormControl>
                  <FormMessage>{form.formState.errors.companyName?.message && t(`createUser.${form.formState.errors.companyName.message as string}`)}</FormMessage>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>{t('email')}</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder={t('createUser.placeholderEmail')!} {...field} />
                  </FormControl>
                  <FormMessage>{form.formState.errors.email?.message && t(`createUser.${form.formState.errors.email.message as string}`)}</FormMessage>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>{t('password')}</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder={t('createUser.placeholderPassword')!} {...field} />
                  </FormControl>
                  <FormMessage>{form.formState.errors.password?.message && t(`createUser.${form.formState.errors.password.message as string}`)}</FormMessage>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>{t('createUser.confirmPassword')}</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder={t('createUser.placeholderConfirmPassword')!} {...field} />
                  </FormControl>
                  <FormMessage>{form.formState.errors.confirmPassword?.message && t(`createUser.${form.formState.errors.confirmPassword.message as string}`)}</FormMessage>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem className="md:col-span-1">
                  <FormLabel>{t('createUser.accessProfile')}</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder={t('createUser.selectRole')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">{t('createUser.roles.user')}</SelectItem>
                      <SelectItem value="support">{t('createUser.roles.support')}</SelectItem>
                      <SelectItem value="admin">{t('createUser.roles.admin')}</SelectItem>
                      <SelectItem value="super_admin">{t('createUser.roles.super_admin')}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage>{form.formState.errors.role?.message && t(`createUser.${form.formState.errors.role.message as string}`)}</FormMessage>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="plan"
              render={({ field }) => (
                <FormItem className="md:col-span-1">
                  <FormLabel>{t('plan')}</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder={t('createUser.selectPlan')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="starter">Starter</SelectItem>
                      <SelectItem value="basic">Basic</SelectItem>
                      <SelectItem value="pro">Pro</SelectItem>
                      <SelectItem value="enterprise">Enterprise</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />

            <div className="md:col-span-1">
              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? t('createUser.submitting') : t('createUser.submit')}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}