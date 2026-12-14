-- ============================================================================
-- Realestatein Security Hardening: RLS + Admin Roles + Storage Lockdown
-- Run this script in Supabase SQL Editor for project: wezcqiwatqdncqnvjxvh
-- ============================================================================

-- 1. Roles table: maps auth.users -> 'admin' | 'user'
CREATE TABLE IF NOT EXISTS public.user_roles (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Drop any existing policies on user_roles
DO $$
DECLARE
    pol RECORD;
BEGIN
    FOR pol IN
        SELECT policyname
        FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'user_roles'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.user_roles;', pol.policyname);
    END LOOP;
END $$;

-- Users may ONLY read their own role; no client can insert/update/delete roles
CREATE POLICY "Users can read own role"
    ON public.user_roles
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

REVOKE INSERT, UPDATE, DELETE ON public.user_roles FROM anon, authenticated;
GRANT SELECT ON public.user_roles TO authenticated;

-- 2. Helper function to verify admin status inside RLS policies
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles
        WHERE user_id = auth.uid()
          AND role = 'admin'
    );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- 3. Enable RLS on EVERY table in public schema (default deny for unlisted tables)
DO $$
DECLARE
    tbl RECORD;
BEGIN
    FOR tbl IN
        SELECT tablename
        FROM pg_tables
        WHERE schemaname = 'public'
    LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl.tablename);
    END LOOP;
END $$;

-- 3b. Ensure public.profiles (if present) allows users to read/update only their own row
--     and does not block auth.users signup triggers
DO $$
DECLARE
    pol RECORD;
BEGIN
    IF to_regclass('public.profiles') IS NOT NULL THEN
        FOR pol IN
            SELECT policyname
            FROM pg_policies
            WHERE schemaname = 'public' AND tablename = 'profiles'
        LOOP
            EXECUTE format('DROP POLICY IF EXISTS %I ON public.profiles;', pol.policyname);
        END LOOP;

        EXECUTE 'CREATE POLICY "Users can read own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);';
        EXECUTE 'CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);';
        EXECUTE 'CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);';
        EXECUTE 'REVOKE ALL ON public.profiles FROM anon;';
        EXECUTE 'GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;';
    END IF;
END $$;

-- 4. Lock down public.realestatein_properties
--    - Public SELECT allowed (property showcase)
--    - INSERT / UPDATE / DELETE strictly restricted to verified admins
DO $$
DECLARE
    pol RECORD;
BEGIN
    FOR pol IN
        SELECT policyname
        FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'realestatein_properties'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.realestatein_properties;', pol.policyname);
    END LOOP;
END $$;

CREATE POLICY "Public can view properties"
    ON public.realestatein_properties
    FOR SELECT
    TO anon, authenticated
    USING (true);

CREATE POLICY "Only admin can insert properties"
    ON public.realestatein_properties
    FOR INSERT
    TO authenticated
    WITH CHECK (public.is_admin());

CREATE POLICY "Only admin can update properties"
    ON public.realestatein_properties
    FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

CREATE POLICY "Only admin can delete properties"
    ON public.realestatein_properties
    FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- Ensure anon cannot even attempt write privileges at SQL GRANT level
REVOKE INSERT, UPDATE, DELETE ON public.realestatein_properties FROM anon;
GRANT SELECT ON public.realestatein_properties TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.realestatein_properties TO authenticated;

-- 5. Supabase Storage bucket "images": public read, admin-only write/delete
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'images',
    'images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO UPDATE
SET public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

DO $$
DECLARE
    pol RECORD;
BEGIN
    FOR pol IN
        SELECT policyname
        FROM pg_policies
        WHERE schemaname = 'storage' AND tablename = 'objects'
          AND (
              policyname ILIKE '%images%'
              OR policyname ILIKE '%public%'
              OR policyname ILIKE '%admin%'
          )
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects;', pol.policyname);
    END LOOP;
END $$;

CREATE POLICY "Public read images bucket"
    ON storage.objects
    FOR SELECT
    TO anon, authenticated
    USING (bucket_id = 'images');

CREATE POLICY "Admin insert images bucket"
    ON storage.objects
    FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'images' AND public.is_admin());

CREATE POLICY "Admin update images bucket"
    ON storage.objects
    FOR UPDATE
    TO authenticated
    USING (bucket_id = 'images' AND public.is_admin())
    WITH CHECK (bucket_id = 'images' AND public.is_admin());

CREATE POLICY "Admin delete images bucket"
    ON storage.objects
    FOR DELETE
    TO authenticated
    USING (bucket_id = 'images' AND public.is_admin());

-- ============================================================================
-- 6. PROMOTE YOUR ADMIN ACCOUNT
--    First create your account via /register or Supabase Auth -> Users,
--    then uncomment and run the query below with your exact admin email:
-- ============================================================================
-- INSERT INTO public.user_roles (user_id, role)
-- SELECT id, 'admin'
-- FROM auth.users
-- WHERE email = 'YOUR_ADMIN_EMAIL@example.com'
-- ON CONFLICT (user_id) DO UPDATE SET role = 'admin';
