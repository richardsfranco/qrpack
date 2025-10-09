-- Configuração dos buckets do Supabase Storage para QRPack

-- 1. Criar bucket para imagens de produtos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  true,
  5242880, -- 5MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
);

-- 2. Criar bucket para documentos de produtos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-documents',
  'product-documents',
  false, -- Privado por padrão
  10485760, -- 10MB
  ARRAY['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
);

-- 3. Criar bucket para vídeos de produtos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-videos',
  'product-videos',
  true,
  52428800, -- 50MB
  ARRAY['video/mp4', 'video/webm', 'video/ogg']
);

-- 4. Criar bucket para avatars de usuários
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'user-avatars',
  'user-avatars',
  true,
  2097152, -- 2MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
);

-- 5. Criar bucket para logos de empresas
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'company-logos',
  'company-logos',
  true,
  2097152, -- 2MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
);

-- Políticas RLS para product-images bucket
CREATE POLICY "Usuários autenticados podem ver imagens de produtos"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images' AND auth.role() = 'authenticated');

CREATE POLICY "Usuários podem fazer upload de imagens de produtos da sua empresa"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'product-images' 
  AND auth.role() = 'authenticated'
  AND (
    -- Verificar se o usuário pertence à empresa do produto
    EXISTS (
      SELECT 1 FROM products p
      JOIN user_companies uc ON p.company_id = uc.company_id
      WHERE p.id::text = (storage.foldername(name))[1]
      AND uc.user_id = auth.uid()
      AND uc.role IN ('owner', 'admin', 'member')
    )
  )
);

CREATE POLICY "Usuários podem atualizar imagens de produtos da sua empresa"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'product-images' 
  AND auth.role() = 'authenticated'
  AND (
    EXISTS (
      SELECT 1 FROM products p
      JOIN user_companies uc ON p.company_id = uc.company_id
      WHERE p.id::text = (storage.foldername(name))[1]
      AND uc.user_id = auth.uid()
      AND uc.role IN ('owner', 'admin', 'member')
    )
  )
);

CREATE POLICY "Usuários podem deletar imagens de produtos da sua empresa"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'product-images' 
  AND auth.role() = 'authenticated'
  AND (
    EXISTS (
      SELECT 1 FROM products p
      JOIN user_companies uc ON p.company_id = uc.company_id
      WHERE p.id::text = (storage.foldername(name))[1]
      AND uc.user_id = auth.uid()
      AND uc.role IN ('owner', 'admin')
    )
  )
);

-- Políticas RLS para product-documents bucket
CREATE POLICY "Usuários autenticados podem ver documentos de produtos da sua empresa"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'product-documents' 
  AND auth.role() = 'authenticated'
  AND (
    EXISTS (
      SELECT 1 FROM products p
      JOIN user_companies uc ON p.company_id = uc.company_id
      WHERE p.id::text = (storage.foldername(name))[1]
      AND uc.user_id = auth.uid()
      AND uc.role IN ('owner', 'admin', 'member')
    )
  )
);

CREATE POLICY "Usuários podem fazer upload de documentos de produtos da sua empresa"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'product-documents' 
  AND auth.role() = 'authenticated'
  AND (
    EXISTS (
      SELECT 1 FROM products p
      JOIN user_companies uc ON p.company_id = uc.company_id
      WHERE p.id::text = (storage.foldername(name))[1]
      AND uc.user_id = auth.uid()
      AND uc.role IN ('owner', 'admin', 'member')
    )
  )
);

CREATE POLICY "Usuários podem atualizar documentos de produtos da sua empresa"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'product-documents' 
  AND auth.role() = 'authenticated'
  AND (
    EXISTS (
      SELECT 1 FROM products p
      JOIN user_companies uc ON p.company_id = uc.company_id
      WHERE p.id::text = (storage.foldername(name))[1]
      AND uc.user_id = auth.uid()
      AND uc.role IN ('owner', 'admin', 'member')
    )
  )
);

CREATE POLICY "Usuários podem deletar documentos de produtos da sua empresa"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'product-documents' 
  AND auth.role() = 'authenticated'
  AND (
    EXISTS (
      SELECT 1 FROM products p
      JOIN user_companies uc ON p.company_id = uc.company_id
      WHERE p.id::text = (storage.foldername(name))[1]
      AND uc.user_id = auth.uid()
      AND uc.role IN ('owner', 'admin')
    )
  )
);

-- Políticas RLS para product-videos bucket
CREATE POLICY "Usuários autenticados podem ver vídeos de produtos"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-videos' AND auth.role() = 'authenticated');

CREATE POLICY "Usuários podem fazer upload de vídeos de produtos da sua empresa"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'product-videos' 
  AND auth.role() = 'authenticated'
  AND (
    EXISTS (
      SELECT 1 FROM products p
      JOIN user_companies uc ON p.company_id = uc.company_id
      WHERE p.id::text = (storage.foldername(name))[1]
      AND uc.user_id = auth.uid()
      AND uc.role IN ('owner', 'admin', 'member')
    )
  )
);

CREATE POLICY "Usuários podem atualizar vídeos de produtos da sua empresa"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'product-videos' 
  AND auth.role() = 'authenticated'
  AND (
    EXISTS (
      SELECT 1 FROM products p
      JOIN user_companies uc ON p.company_id = uc.company_id
      WHERE p.id::text = (storage.foldername(name))[1]
      AND uc.user_id = auth.uid()
      AND uc.role IN ('owner', 'admin', 'member')
    )
  )
);

CREATE POLICY "Usuários podem deletar vídeos de produtos da sua empresa"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'product-videos' 
  AND auth.role() = 'authenticated'
  AND (
    EXISTS (
      SELECT 1 FROM products p
      JOIN user_companies uc ON p.company_id = uc.company_id
      WHERE p.id::text = (storage.foldername(name))[1]
      AND uc.user_id = auth.uid()
      AND uc.role IN ('owner', 'admin')
    )
  )
);

-- Políticas RLS para user-avatars bucket
CREATE POLICY "Usuários podem ver avatars"
ON storage.objects FOR SELECT
USING (bucket_id = 'user-avatars');

CREATE POLICY "Usuários podem fazer upload do próprio avatar"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'user-avatars' 
  AND auth.role() = 'authenticated'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Usuários podem atualizar o próprio avatar"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'user-avatars' 
  AND auth.role() = 'authenticated'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Usuários podem deletar o próprio avatar"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'user-avatars' 
  AND auth.role() = 'authenticated'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Políticas RLS para company-logos bucket
CREATE POLICY "Usuários podem ver logos de empresas"
ON storage.objects FOR SELECT
USING (bucket_id = 'company-logos');

CREATE POLICY "Usuários podem fazer upload de logo da sua empresa"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'company-logos' 
  AND auth.role() = 'authenticated'
  AND (
    EXISTS (
      SELECT 1 FROM user_companies uc
      WHERE uc.company_id::text = (storage.foldername(name))[1]
      AND uc.user_id = auth.uid()
      AND uc.role IN ('owner', 'admin')
    )
  )
);

CREATE POLICY "Usuários podem atualizar logo da sua empresa"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'company-logos' 
  AND auth.role() = 'authenticated'
  AND (
    EXISTS (
      SELECT 1 FROM user_companies uc
      WHERE uc.company_id::text = (storage.foldername(name))[1]
      AND uc.user_id = auth.uid()
      AND uc.role IN ('owner', 'admin')
    )
  )
);

CREATE POLICY "Usuários podem deletar logo da sua empresa"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'company-logos' 
  AND auth.role() = 'authenticated'
  AND (
    EXISTS (
      SELECT 1 FROM user_companies uc
      WHERE uc.company_id::text = (storage.foldername(name))[1]
      AND uc.user_id = auth.uid()
      AND uc.role IN ('owner', 'admin')
    )
  )
);