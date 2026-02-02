-- ============================================
-- MYPPTAI - COMPLETE DATABASE MIGRATION (single file)
-- Run this in the Supabase SQL editor or psql connected to your DB
-- ============================================

-- Ensure uuid/gen_random_uuid is available
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create enum app_role if not exists
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
    CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
  END IF;
END$$;

-- 1. TABLES (create if not exists)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID NOT NULL PRIMARY KEY,
  display_name TEXT,
  avatar_url TEXT,
  plan_type TEXT NOT NULL DEFAULT 'free',
  credits_used INTEGER NOT NULL DEFAULT 0,
  credits_limit INTEGER NOT NULL DEFAULT 3,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.presentations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  prompt TEXT,
  template_id TEXT NOT NULL DEFAULT 'corporate',
  slides_data JSONB NOT NULL DEFAULT '[]'::jsonb,
  settings JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  role app_role NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);

CREATE TABLE IF NOT EXISTS public.admin_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  value TEXT,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_by UUID
);

CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category TEXT NOT NULL,
  key TEXT NOT NULL,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_by UUID,
  UNIQUE(category, key)
);

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 2. ENABLE RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.presentations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- 3. INDEXES (if not exists)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'idx_profiles_plan_type') THEN
    CREATE INDEX idx_profiles_plan_type ON public.profiles(plan_type);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'idx_presentations_user_id') THEN
    CREATE INDEX idx_presentations_user_id ON public.presentations(user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'idx_presentations_created_at') THEN
    CREATE INDEX idx_presentations_created_at ON public.presentations(created_at DESC);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'idx_user_roles_user_id') THEN
    CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'idx_site_settings_category') THEN
    CREATE INDEX idx_site_settings_category ON public.site_settings(category);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'idx_contact_messages_read') THEN
    CREATE INDEX idx_contact_messages_read ON public.contact_messages(read);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'idx_contact_messages_created_at') THEN
    CREATE INDEX idx_contact_messages_created_at ON public.contact_messages(created_at DESC);
  END IF;
END$$;

-- 4. FUNCTIONS (idempotent where appropriate)

-- has_role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- get_user_role
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT role FROM public.user_roles WHERE user_id = _user_id LIMIT 1
$$;

-- check_user_quota
CREATE OR REPLACE FUNCTION public.check_user_quota(user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE result JSONB;
BEGIN
  SELECT jsonb_build_object(
    'plan_type', p.plan_type,
    'credits_used', p.credits_used,
    'credits_limit', p.credits_limit,
    'credits_remaining', p.credits_limit - p.credits_used,
    'can_generate', p.credits_used < p.credits_limit OR p.plan_type = 'enterprise'
  ) INTO result FROM public.profiles p WHERE p.id = user_id;
  RETURN COALESCE(result, jsonb_build_object('plan_type','free','credits_used',0,'credits_limit',3,'credits_remaining',3,'can_generate',true));
END;
$$;

-- deduct_user_credit
CREATE OR REPLACE FUNCTION public.deduct_user_credit(user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE result JSONB; current_used INTEGER; current_limit INTEGER; current_plan TEXT;
BEGIN
  SELECT credits_used, credits_limit, plan_type INTO current_used, current_limit, current_plan FROM public.profiles WHERE id = user_id;
  IF current_plan = 'enterprise' THEN
    RETURN jsonb_build_object('success', true, 'credits_used', current_used, 'credits_limit', current_limit, 'credits_remaining', -1, 'message', 'Enterprise plan - unlimited credits');
  END IF;
  IF current_used >= current_limit THEN
    RETURN jsonb_build_object('success', false, 'credits_used', current_used, 'credits_limit', current_limit, 'credits_remaining', 0, 'message', 'Credit limit reached. Please upgrade your plan.');
  END IF;
  UPDATE public.profiles SET credits_used = credits_used + 1 WHERE id = user_id;
  RETURN jsonb_build_object('success', true, 'credits_used', current_used + 1, 'credits_limit', current_limit, 'credits_remaining', current_limit - current_used - 1, 'message', 'Credit deducted successfully');
END;
$$;

-- reset_monthly_credits
CREATE OR REPLACE FUNCTION public.reset_monthly_credits()
RETURNS VOID
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  UPDATE public.profiles SET credits_used = 0 WHERE plan_type = 'free';
END;
$$;

-- handle_new_user (trigger function)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (new.id, new.raw_user_meta_data ->> 'display_name')
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

-- update_updated_at_column
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 5. TRIGGERS (drop if exists, then create)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_created') THEN
    DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
  END IF;
EXCEPTION WHEN OTHERS THEN
  -- ignore if auth.users doesn't exist in this environment
  NULL;
END$$;

-- create trigger if auth.users exists
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'auth' AND c.relname = 'users') THEN
    CREATE TRIGGER on_auth_user_created
      AFTER INSERT ON auth.users
      FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
  END IF;
END$$;

-- update timestamps triggers (safe recreate)
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_presentations_updated_at ON public.presentations;
CREATE TRIGGER update_presentations_updated_at
  BEFORE UPDATE ON public.presentations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER update_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 6. RLS POLICIES (drop then create)

-- profiles
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;
CREATE POLICY "Admins can update all profiles" ON public.profiles FOR UPDATE USING (has_role(auth.uid(), 'admin'));

-- presentations
DROP POLICY IF EXISTS "Users can view their own presentations" ON public.presentations;
CREATE POLICY "Users can view their own presentations" ON public.presentations FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can create their own presentations" ON public.presentations;
CREATE POLICY "Users can create their own presentations" ON public.presentations FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update their own presentations" ON public.presentations;
CREATE POLICY "Users can update their own presentations" ON public.presentations FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete their own presentations" ON public.presentations;
CREATE POLICY "Users can delete their own presentations" ON public.presentations FOR DELETE USING (auth.uid() = user_id);

-- user_roles
DROP POLICY IF EXISTS "Users can view their own role" ON public.user_roles;
CREATE POLICY "Users can view their own role" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Admins can view all roles" ON public.user_roles;
CREATE POLICY "Admins can view all roles" ON public.user_roles FOR SELECT USING (has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins can manage roles" ON public.user_roles;
CREATE POLICY "Admins can manage roles" ON public.user_roles FOR ALL USING (has_role(auth.uid(), 'admin'));

-- admin_settings
DROP POLICY IF EXISTS "Admins can select settings" ON public.admin_settings;
CREATE POLICY "Admins can select settings" ON public.admin_settings FOR SELECT USING (has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins can manage settings" ON public.admin_settings;
CREATE POLICY "Admins can manage settings" ON public.admin_settings FOR ALL USING (has_role(auth.uid(), 'admin'));

-- site_settings
DROP POLICY IF EXISTS "Anyone can view site settings" ON public.site_settings;
CREATE POLICY "Anyone can view site settings" ON public.site_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins can manage site settings" ON public.site_settings;
CREATE POLICY "Admins can manage site settings" ON public.site_settings FOR ALL USING (has_role(auth.uid(), 'admin'));

-- contact_messages
DROP POLICY IF EXISTS "Anyone can submit contact form" ON public.contact_messages;
CREATE POLICY "Anyone can submit contact form" ON public.contact_messages FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Admins can view contact messages" ON public.contact_messages;
CREATE POLICY "Admins can view contact messages" ON public.contact_messages FOR SELECT USING (has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins can update messages" ON public.contact_messages;
CREATE POLICY "Admins can update messages" ON public.contact_messages FOR UPDATE USING (has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins can delete messages" ON public.contact_messages;
CREATE POLICY "Admins can delete messages" ON public.contact_messages FOR DELETE USING (has_role(auth.uid(), 'admin'));

-- 7. STORAGE BUCKET (safe insert)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'slide-images') THEN
    INSERT INTO storage.buckets (id, name, "public") VALUES ('slide-images', 'slide-images', true);
  END IF;
END$$;

-- Storage policies (drop then create to be idempotent)
DROP POLICY IF EXISTS "Users can upload slide images" ON storage.objects;
CREATE POLICY "Users can upload slide images" ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'slide-images' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Anyone can view slide images" ON storage.objects;
CREATE POLICY "Anyone can view slide images" ON storage.objects FOR SELECT
USING (bucket_id = 'slide-images');

DROP POLICY IF EXISTS "Users can delete their images" ON storage.objects;
CREATE POLICY "Users can delete their images" ON storage.objects FOR DELETE
USING (bucket_id = 'slide-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- ============================================
-- MIGRATION COMPLETE
-- ============================================

-- Optional: verification queries (uncomment to run)
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
-- SELECT routine_name FROM information_schema.routines WHERE routine_schema = 'public';
-- SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';
-- SELECT * FROM storage.buckets WHERE id = 'slide-images';
