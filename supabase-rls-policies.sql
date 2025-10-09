-- QRPack Row Level Security (RLS) Policies for Supabase
-- Execute this script after creating the main schema

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.manufacturers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.manufacturer_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipe_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assembly_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assembly_step_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qr_scans ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user is super admin
CREATE OR REPLACE FUNCTION is_super_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = user_id AND role = 'super_admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user belongs to company
CREATE OR REPLACE FUNCTION user_belongs_to_company(user_id UUID, company_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.user_companies 
        WHERE user_id = user_belongs_to_company.user_id 
        AND company_id = user_belongs_to_company.company_id 
        AND is_active = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user has role in company
CREATE OR REPLACE FUNCTION user_has_company_role(user_id UUID, company_id UUID, required_role user_company_role)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.user_companies 
        WHERE user_id = user_has_company_role.user_id 
        AND company_id = user_has_company_role.company_id 
        AND role = required_role
        AND is_active = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Users table policies
CREATE POLICY "Users can view their own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Super admins can view all users" ON public.users
    FOR SELECT USING (is_super_admin(auth.uid()));

CREATE POLICY "Super admins can update all users" ON public.users
    FOR UPDATE USING (is_super_admin(auth.uid()));

CREATE POLICY "Super admins can insert users" ON public.users
    FOR INSERT WITH CHECK (is_super_admin(auth.uid()));

-- Companies table policies
CREATE POLICY "Users can view companies they belong to" ON public.companies
    FOR SELECT USING (
        is_super_admin(auth.uid()) OR 
        user_belongs_to_company(auth.uid(), id)
    );

CREATE POLICY "Company owners and admins can update companies" ON public.companies
    FOR UPDATE USING (
        is_super_admin(auth.uid()) OR 
        user_has_company_role(auth.uid(), id, 'owner') OR
        user_has_company_role(auth.uid(), id, 'admin')
    );

CREATE POLICY "Authenticated users can create companies" ON public.companies
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Company owners can delete companies" ON public.companies
    FOR DELETE USING (
        is_super_admin(auth.uid()) OR 
        user_has_company_role(auth.uid(), id, 'owner')
    );

-- User-Companies table policies
CREATE POLICY "Users can view their company relationships" ON public.user_companies
    FOR SELECT USING (
        is_super_admin(auth.uid()) OR 
        user_id = auth.uid() OR
        user_belongs_to_company(auth.uid(), company_id)
    );

CREATE POLICY "Company owners and admins can manage user relationships" ON public.user_companies
    FOR ALL USING (
        is_super_admin(auth.uid()) OR 
        user_has_company_role(auth.uid(), company_id, 'owner') OR
        user_has_company_role(auth.uid(), company_id, 'admin')
    );

CREATE POLICY "Users can join companies" ON public.user_companies
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND (
            user_id = auth.uid() OR
            is_super_admin(auth.uid()) OR
            user_has_company_role(auth.uid(), company_id, 'owner') OR
            user_has_company_role(auth.uid(), company_id, 'admin')
        )
    );

-- Manufacturers table policies (read-only for most users)
CREATE POLICY "Anyone can view manufacturers" ON public.manufacturers
    FOR SELECT USING (true);

CREATE POLICY "Super admins can manage manufacturers" ON public.manufacturers
    FOR ALL USING (is_super_admin(auth.uid()));

-- Manufacturer translations policies
CREATE POLICY "Anyone can view manufacturer translations" ON public.manufacturer_translations
    FOR SELECT USING (true);

CREATE POLICY "Super admins can manage manufacturer translations" ON public.manufacturer_translations
    FOR ALL USING (is_super_admin(auth.uid()));

-- Products table policies
CREATE POLICY "Users can view products from their companies" ON public.products
    FOR SELECT USING (
        is_super_admin(auth.uid()) OR 
        user_belongs_to_company(auth.uid(), company_id)
    );

CREATE POLICY "Company members can manage products" ON public.products
    FOR ALL USING (
        is_super_admin(auth.uid()) OR 
        user_belongs_to_company(auth.uid(), company_id)
    );

CREATE POLICY "Authenticated users can create products" ON public.products
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND (
            is_super_admin(auth.uid()) OR 
            user_belongs_to_company(auth.uid(), company_id)
        )
    );

-- Product translations policies
CREATE POLICY "Users can view product translations from their companies" ON public.product_translations
    FOR SELECT USING (
        is_super_admin(auth.uid()) OR 
        EXISTS (
            SELECT 1 FROM public.products p 
            WHERE p.id = product_id 
            AND user_belongs_to_company(auth.uid(), p.company_id)
        )
    );

CREATE POLICY "Company members can manage product translations" ON public.product_translations
    FOR ALL USING (
        is_super_admin(auth.uid()) OR 
        EXISTS (
            SELECT 1 FROM public.products p 
            WHERE p.id = product_id 
            AND user_belongs_to_company(auth.uid(), p.company_id)
        )
    );

-- Recipes table policies
CREATE POLICY "Users can view recipes from their companies" ON public.recipes
    FOR SELECT USING (
        is_super_admin(auth.uid()) OR 
        EXISTS (
            SELECT 1 FROM public.products p 
            WHERE p.id = product_id 
            AND user_belongs_to_company(auth.uid(), p.company_id)
        )
    );

CREATE POLICY "Company members can manage recipes" ON public.recipes
    FOR ALL USING (
        is_super_admin(auth.uid()) OR 
        EXISTS (
            SELECT 1 FROM public.products p 
            WHERE p.id = product_id 
            AND user_belongs_to_company(auth.uid(), p.company_id)
        )
    );

-- Recipe translations policies
CREATE POLICY "Users can view recipe translations from their companies" ON public.recipe_translations
    FOR SELECT USING (
        is_super_admin(auth.uid()) OR 
        EXISTS (
            SELECT 1 FROM public.recipes r
            JOIN public.products p ON p.id = r.product_id
            WHERE r.id = recipe_id 
            AND user_belongs_to_company(auth.uid(), p.company_id)
        )
    );

CREATE POLICY "Company members can manage recipe translations" ON public.recipe_translations
    FOR ALL USING (
        is_super_admin(auth.uid()) OR 
        EXISTS (
            SELECT 1 FROM public.recipes r
            JOIN public.products p ON p.id = r.product_id
            WHERE r.id = recipe_id 
            AND user_belongs_to_company(auth.uid(), p.company_id)
        )
    );

-- Assembly steps policies
CREATE POLICY "Users can view assembly steps from their companies" ON public.assembly_steps
    FOR SELECT USING (
        is_super_admin(auth.uid()) OR 
        EXISTS (
            SELECT 1 FROM public.recipes r
            JOIN public.products p ON p.id = r.product_id
            WHERE r.id = recipe_id 
            AND user_belongs_to_company(auth.uid(), p.company_id)
        )
    );

CREATE POLICY "Company members can manage assembly steps" ON public.assembly_steps
    FOR ALL USING (
        is_super_admin(auth.uid()) OR 
        EXISTS (
            SELECT 1 FROM public.recipes r
            JOIN public.products p ON p.id = r.product_id
            WHERE r.id = recipe_id 
            AND user_belongs_to_company(auth.uid(), p.company_id)
        )
    );

-- Assembly step translations policies
CREATE POLICY "Users can view assembly step translations from their companies" ON public.assembly_step_translations
    FOR SELECT USING (
        is_super_admin(auth.uid()) OR 
        EXISTS (
            SELECT 1 FROM public.assembly_steps s
            JOIN public.recipes r ON r.id = s.recipe_id
            JOIN public.products p ON p.id = r.product_id
            WHERE s.id = step_id 
            AND user_belongs_to_company(auth.uid(), p.company_id)
        )
    );

CREATE POLICY "Company members can manage assembly step translations" ON public.assembly_step_translations
    FOR ALL USING (
        is_super_admin(auth.uid()) OR 
        EXISTS (
            SELECT 1 FROM public.assembly_steps s
            JOIN public.recipes r ON r.id = s.recipe_id
            JOIN public.products p ON p.id = r.product_id
            WHERE s.id = step_id 
            AND user_belongs_to_company(auth.uid(), p.company_id)
        )
    );

-- Product views policies (analytics - more permissive for tracking)
CREATE POLICY "Anyone can insert product views" ON public.product_views
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view analytics from their companies" ON public.product_views
    FOR SELECT USING (
        is_super_admin(auth.uid()) OR 
        EXISTS (
            SELECT 1 FROM public.products p 
            WHERE p.id = product_id 
            AND user_belongs_to_company(auth.uid(), p.company_id)
        )
    );

-- QR scans policies (analytics - more permissive for tracking)
CREATE POLICY "Anyone can insert QR scans" ON public.qr_scans
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view QR scan analytics from their companies" ON public.qr_scans
    FOR SELECT USING (
        is_super_admin(auth.uid()) OR 
        EXISTS (
            SELECT 1 FROM public.products p 
            WHERE p.id = product_id 
            AND user_belongs_to_company(auth.uid(), p.company_id)
        )
    );

-- Grant necessary permissions to authenticated users
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Grant permissions to anonymous users for public access (QR scanning)
GRANT USAGE ON SCHEMA public TO anon;
GRANT SELECT ON public.products TO anon;
GRANT SELECT ON public.product_translations TO anon;
GRANT SELECT ON public.recipes TO anon;
GRANT SELECT ON public.recipe_translations TO anon;
GRANT SELECT ON public.assembly_steps TO anon;
GRANT SELECT ON public.assembly_step_translations TO anon;
GRANT SELECT ON public.manufacturers TO anon;
GRANT SELECT ON public.manufacturer_translations TO anon;
GRANT INSERT ON public.product_views TO anon;
GRANT INSERT ON public.qr_scans TO anon;