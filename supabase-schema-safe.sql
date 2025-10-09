-- QRPack Database Schema for Supabase (Safe Version)
-- Execute this script in your Supabase SQL Editor
-- This version handles existing types gracefully

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create custom types/enums with existence checks
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE user_role AS ENUM ('super_admin', 'admin', 'support', 'user');
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_language') THEN
        CREATE TYPE user_language AS ENUM ('pt', 'en', 'es');
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'company_plan') THEN
        CREATE TYPE company_plan AS ENUM ('free', 'basic', 'premium', 'enterprise');
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'company_status') THEN
        CREATE TYPE company_status AS ENUM ('active', 'inactive', 'suspended');
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_company_role') THEN
        CREATE TYPE user_company_role AS ENUM ('owner', 'admin', 'member');
    END IF;
END $$;

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    role user_role DEFAULT 'user',
    language user_language DEFAULT 'pt',
    avatar_url TEXT,
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Companies table
CREATE TABLE IF NOT EXISTS public.companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    tax_id VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(20),
    website VARCHAR(255),
    address JSONB,
    logo_url TEXT,
    plan company_plan DEFAULT 'free',
    status company_status DEFAULT 'active',
    settings JSONB DEFAULT '{}',
    subscription_expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User-Company relationship table
CREATE TABLE IF NOT EXISTS public.user_companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    role user_company_role DEFAULT 'member',
    permissions JSONB DEFAULT '[]',
    is_active BOOLEAN DEFAULT true,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, company_id)
);

-- Manufacturers table
CREATE TABLE IF NOT EXISTS public.manufacturers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    website VARCHAR(255),
    logo_url TEXT,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Manufacturer translations table
CREATE TABLE IF NOT EXISTS public.manufacturer_translations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    manufacturer_id UUID NOT NULL REFERENCES public.manufacturers(id) ON DELETE CASCADE,
    language user_language NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(manufacturer_id, language)
);

-- Products table
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    manufacturer_id UUID REFERENCES public.manufacturers(id),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    sku VARCHAR(100),
    barcode VARCHAR(100),
    category VARCHAR(100),
    subcategory VARCHAR(100),
    weight DECIMAL(10,3),
    dimensions JSONB, -- {width, height, depth, unit}
    images JSONB DEFAULT '[]', -- Array of image URLs
    videos JSONB DEFAULT '[]', -- Array of video URLs
    documents JSONB DEFAULT '[]', -- Array of document URLs
    metadata JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Product translations table
CREATE TABLE IF NOT EXISTS public.product_translations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    language user_language NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(product_id, language)
);

-- Recipes table (assembly instructions)
CREATE TABLE IF NOT EXISTS public.recipes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    difficulty_level INTEGER DEFAULT 1 CHECK (difficulty_level >= 1 AND difficulty_level <= 5),
    estimated_time INTEGER, -- in minutes
    tools_required JSONB DEFAULT '[]',
    safety_warnings JSONB DEFAULT '[]',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Recipe translations table
CREATE TABLE IF NOT EXISTS public.recipe_translations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipe_id UUID NOT NULL REFERENCES public.recipes(id) ON DELETE CASCADE,
    language user_language NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    tools_required JSONB DEFAULT '[]',
    safety_warnings JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(recipe_id, language)
);

-- Assembly steps table
CREATE TABLE IF NOT EXISTS public.assembly_steps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipe_id UUID NOT NULL REFERENCES public.recipes(id) ON DELETE CASCADE,
    step_number INTEGER NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    image_url TEXT,
    video_url TEXT,
    estimated_time INTEGER, -- in minutes
    is_optional BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(recipe_id, step_number)
);

-- Assembly step translations table
CREATE TABLE IF NOT EXISTS public.assembly_step_translations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    step_id UUID NOT NULL REFERENCES public.assembly_steps(id) ON DELETE CASCADE,
    language user_language NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(step_id, language)
);

-- Product views table (analytics)
CREATE TABLE IF NOT EXISTS public.product_views (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.users(id),
    session_id VARCHAR(255),
    ip_address INET,
    user_agent TEXT,
    referrer TEXT,
    country VARCHAR(2),
    city VARCHAR(100),
    device_type VARCHAR(50),
    browser VARCHAR(50),
    os VARCHAR(50),
    viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- QR scans table (analytics)
CREATE TABLE IF NOT EXISTS public.qr_scans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.users(id),
    session_id VARCHAR(255),
    qr_code_data TEXT,
    ip_address INET,
    user_agent TEXT,
    referrer TEXT,
    country VARCHAR(2),
    city VARCHAR(100),
    device_type VARCHAR(50),
    browser VARCHAR(50),
    os VARCHAR(50),
    scanned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance (only if they don't exist)
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);
CREATE INDEX IF NOT EXISTS idx_companies_tax_id ON public.companies(tax_id);
CREATE INDEX IF NOT EXISTS idx_companies_status ON public.companies(status);
CREATE INDEX IF NOT EXISTS idx_user_companies_user_id ON public.user_companies(user_id);
CREATE INDEX IF NOT EXISTS idx_user_companies_company_id ON public.user_companies(company_id);
CREATE INDEX IF NOT EXISTS idx_products_company_id ON public.products(company_id);
CREATE INDEX IF NOT EXISTS idx_products_manufacturer_id ON public.products(manufacturer_id);
CREATE INDEX IF NOT EXISTS idx_products_sku ON public.products(sku);
CREATE INDEX IF NOT EXISTS idx_products_barcode ON public.products(barcode);
CREATE INDEX IF NOT EXISTS idx_product_translations_product_id ON public.product_translations(product_id);
CREATE INDEX IF NOT EXISTS idx_product_translations_language ON public.product_translations(language);
CREATE INDEX IF NOT EXISTS idx_recipes_product_id ON public.recipes(product_id);
CREATE INDEX IF NOT EXISTS idx_assembly_steps_recipe_id ON public.assembly_steps(recipe_id);
CREATE INDEX IF NOT EXISTS idx_product_views_product_id ON public.product_views(product_id);
CREATE INDEX IF NOT EXISTS idx_product_views_viewed_at ON public.product_views(viewed_at);
CREATE INDEX IF NOT EXISTS idx_qr_scans_product_id ON public.qr_scans(product_id);
CREATE INDEX IF NOT EXISTS idx_qr_scans_scanned_at ON public.qr_scans(scanned_at);

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers only if they don't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_users_updated_at') THEN
        CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_companies_updated_at') THEN
        CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON public.companies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_user_companies_updated_at') THEN
        CREATE TRIGGER update_user_companies_updated_at BEFORE UPDATE ON public.user_companies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_manufacturers_updated_at') THEN
        CREATE TRIGGER update_manufacturers_updated_at BEFORE UPDATE ON public.manufacturers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_manufacturer_translations_updated_at') THEN
        CREATE TRIGGER update_manufacturer_translations_updated_at BEFORE UPDATE ON public.manufacturer_translations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_products_updated_at') THEN
        CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_product_translations_updated_at') THEN
        CREATE TRIGGER update_product_translations_updated_at BEFORE UPDATE ON public.product_translations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_recipes_updated_at') THEN
        CREATE TRIGGER update_recipes_updated_at BEFORE UPDATE ON public.recipes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_recipe_translations_updated_at') THEN
        CREATE TRIGGER update_recipe_translations_updated_at BEFORE UPDATE ON public.recipe_translations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_assembly_steps_updated_at') THEN
        CREATE TRIGGER update_assembly_steps_updated_at BEFORE UPDATE ON public.assembly_steps FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_assembly_step_translations_updated_at') THEN
        CREATE TRIGGER update_assembly_step_translations_updated_at BEFORE UPDATE ON public.assembly_step_translations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;

-- Insert default data (only if not exists)
INSERT INTO public.manufacturers (id, name, website, description) 
SELECT '00000000-0000-0000-0000-000000000001', 'Genérico', null, 'Fabricante genérico para produtos sem fabricante específico'
WHERE NOT EXISTS (SELECT 1 FROM public.manufacturers WHERE id = '00000000-0000-0000-0000-000000000001');

INSERT INTO public.manufacturers (id, name, website, description) 
SELECT '00000000-0000-0000-0000-000000000002', 'QRPack', 'https://qrpack.com', 'Produtos da própria QRPack'
WHERE NOT EXISTS (SELECT 1 FROM public.manufacturers WHERE id = '00000000-0000-0000-0000-000000000002');

-- Insert manufacturer translations (only if not exists)
INSERT INTO public.manufacturer_translations (manufacturer_id, language, name, description) 
SELECT '00000000-0000-0000-0000-000000000001', 'pt', 'Genérico', 'Fabricante genérico para produtos sem fabricante específico'
WHERE NOT EXISTS (SELECT 1 FROM public.manufacturer_translations WHERE manufacturer_id = '00000000-0000-0000-0000-000000000001' AND language = 'pt');

INSERT INTO public.manufacturer_translations (manufacturer_id, language, name, description) 
SELECT '00000000-0000-0000-0000-000000000001', 'en', 'Generic', 'Generic manufacturer for products without specific manufacturer'
WHERE NOT EXISTS (SELECT 1 FROM public.manufacturer_translations WHERE manufacturer_id = '00000000-0000-0000-0000-000000000001' AND language = 'en');

INSERT INTO public.manufacturer_translations (manufacturer_id, language, name, description) 
SELECT '00000000-0000-0000-0000-000000000001', 'es', 'Genérico', 'Fabricante genérico para productos sin fabricante específico'
WHERE NOT EXISTS (SELECT 1 FROM public.manufacturer_translations WHERE manufacturer_id = '00000000-0000-0000-0000-000000000001' AND language = 'es');

INSERT INTO public.manufacturer_translations (manufacturer_id, language, name, description) 
SELECT '00000000-0000-0000-0000-000000000002', 'pt', 'QRPack', 'Produtos da própria QRPack'
WHERE NOT EXISTS (SELECT 1 FROM public.manufacturer_translations WHERE manufacturer_id = '00000000-0000-0000-0000-000000000002' AND language = 'pt');

INSERT INTO public.manufacturer_translations (manufacturer_id, language, name, description) 
SELECT '00000000-0000-0000-0000-000000000002', 'en', 'QRPack', 'QRPack own products'
WHERE NOT EXISTS (SELECT 1 FROM public.manufacturer_translations WHERE manufacturer_id = '00000000-0000-0000-0000-000000000002' AND language = 'en');

INSERT INTO public.manufacturer_translations (manufacturer_id, language, name, description) 
SELECT '00000000-0000-0000-0000-000000000002', 'es', 'QRPack', 'Productos propios de QRPack'
WHERE NOT EXISTS (SELECT 1 FROM public.manufacturer_translations WHERE manufacturer_id = '00000000-0000-0000-0000-000000000002' AND language = 'es');