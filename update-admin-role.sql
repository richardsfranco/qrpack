-- Script para atualizar o role do usuário admin@qrpack.com para 'admin'
-- Execute este script no Supabase SQL Editor após registrar o usuário

UPDATE public.users 
SET role = 'admin' 
WHERE email = 'admin@qrpack.com';

-- Verificar se a atualização foi bem-sucedida
SELECT id, email, name, role, created_at 
FROM public.users 
WHERE email = 'admin@qrpack.com';