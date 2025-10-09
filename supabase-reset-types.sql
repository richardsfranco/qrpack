-- QRPack Database Types Reset Script
-- ATENÇÃO: Este script remove tipos existentes e pode causar perda de dados
-- Use apenas em ambiente de desenvolvimento

-- Drop existing types in reverse dependency order
DROP TYPE IF EXISTS user_company_role CASCADE;
DROP TYPE IF EXISTS company_status CASCADE;
DROP TYPE IF EXISTS company_plan CASCADE;
DROP TYPE IF EXISTS user_language CASCADE;
DROP TYPE IF EXISTS user_role CASCADE;

-- Recreate types
CREATE TYPE user_role AS ENUM ('super_admin', 'admin', 'support', 'user');
CREATE TYPE user_language AS ENUM ('pt', 'en', 'es');
CREATE TYPE company_plan AS ENUM ('free', 'basic', 'premium', 'enterprise');
CREATE TYPE company_status AS ENUM ('active', 'inactive', 'suspended');
CREATE TYPE user_company_role AS ENUM ('owner', 'admin', 'member');