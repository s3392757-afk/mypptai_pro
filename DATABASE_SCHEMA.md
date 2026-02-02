# 🗄️ Database Schema - Complete SQL Reference

> Complete PostgreSQL schema for MyPPTAI SaaS

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Enums](#enums)
3. [Tables](#tables)
4. [Functions](#functions)
5. [Triggers](#triggers)
6. [RLS Policies](#rls-policies)
7. [Storage Buckets](#storage-buckets)
8. [Complete Migration Script](#complete-migration-script)

---

## 🔍 Overview

| Table | Purpose | RLS |
|-------|---------|-----|
| `profiles` | User accounts & credits | ✅ |
| `presentations` | Saved slide decks | ✅ |
| `user_roles` | Admin/moderator roles | ✅ |
| `admin_settings` | API keys & config | ✅ |
| `site_settings` | CMS content | ✅ |
| `contact_messages` | Form submissions | ✅ |

---

## 🏷️ Enums

```sql
-- User role types
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
```

---

## 📊 Tables

### 1. profiles

Stores user profile data, credits, and plan information.

```sql
CREATE TABLE public.profiles (
  id UUID NOT NULL PRIMARY KEY,
  display_name TEXT,
  avatar_url TEXT,
  plan_type TEXT NOT NULL DEFAULT 'free',
  credits_used INTEGER NOT NULL DEFAULT 0,
  credits_limit INTEGER NOT NULL DEFAULT 3,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_profiles_plan_type ON public.profiles(plan_type);
```

### 2. presentations

Stores user-created presentations with slide data.

```sql
CREATE TABLE public.presentations (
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

-- Enable RLS
ALTER TABLE public.presentations ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_presentations_user_id ON public.presentations(user_id);
CREATE INDEX idx_presentations_created_at ON public.presentations(created_at DESC);
```

### 3. user_roles

Stores user roles for authorization (admin, moderator, user).

```sql
CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  role app_role NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);

-- Enable RLS
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);
```

### 4. admin_settings

Stores admin-only configuration (API keys, etc.).

```sql
CREATE TABLE public.admin_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  value TEXT,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_by UUID
);

-- Enable RLS
ALTER TABLE public.admin_settings ENABLE ROW LEVEL SECURITY;
```

### 5. site_settings

Stores all CMS-managed content (branding, SEO, pricing, etc.).

```sql
CREATE TABLE public.site_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category TEXT NOT NULL,
  key TEXT NOT NULL,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_by UUID,
  UNIQUE(category, key)
);

-- Enable RLS
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_site_settings_category ON public.site_settings(category);
```

### 6. contact_messages

Stores contact form submissions.

```sql
CREATE TABLE public.contact_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_contact_messages_read ON public.contact_messages(read);
CREATE INDEX idx_contact_messages_created_at ON public.contact_messages(created_at DESC);
```

---

## ⚙️ Functions

### has_role (Security Definer)

Checks if a user has a specific role. Used in RLS policies to prevent recursion.

```sql
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;
```

### get_user_role

Returns the user's role.

```sql
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.user_roles WHERE user_id = _user_id LIMIT 1
$$;
```

### check_user_quota

Returns user's quota information.

```sql
CREATE OR REPLACE FUNCTION public.check_user_quota(user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result JSONB;
BEGIN
  SELECT jsonb_build_object(
    'plan_type', p.plan_type,
    'credits_used', p.credits_used,
    'credits_limit', p.credits_limit,
    'credits_remaining', p.credits_limit - p.credits_used,
    'can_generate', p.credits_used < p.credits_limit OR p.plan_type = 'enterprise'
  )
  INTO result
  FROM public.profiles p
  WHERE p.id = user_id;
  
  RETURN COALESCE(result, jsonb_build_object(
    'plan_type', 'free',
    'credits_used', 0,
    'credits_limit', 3,
    'credits_remaining', 3,
    'can_generate', true
  ));
END;
$$;
```

### deduct_user_credit

Deducts one credit from user's quota.

```sql
CREATE OR REPLACE FUNCTION public.deduct_user_credit(user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result JSONB;
  current_used INTEGER;
  current_limit INTEGER;
  current_plan TEXT;
BEGIN
  -- Get current values
  SELECT credits_used, credits_limit, plan_type
  INTO current_used, current_limit, current_plan
  FROM public.profiles
  WHERE id = user_id;
  
  -- Enterprise users have unlimited credits
  IF current_plan = 'enterprise' THEN
    RETURN jsonb_build_object(
      'success', true,
      'credits_used', current_used,
      'credits_limit', current_limit,
      'credits_remaining', -1,
      'message', 'Enterprise plan - unlimited credits'
    );
  END IF;
  
  -- Check if user can generate
  IF current_used >= current_limit THEN
    RETURN jsonb_build_object(
      'success', false,
      'credits_used', current_used,
      'credits_limit', current_limit,
      'credits_remaining', 0,
      'message', 'Credit limit reached. Please upgrade your plan.'
    );
  END IF;
  
  -- Deduct credit
  UPDATE public.profiles
  SET credits_used = credits_used + 1
  WHERE id = user_id;
  
  RETURN jsonb_build_object(
    'success', true,
    'credits_used', current_used + 1,
    'credits_limit', current_limit,
    'credits_remaining', current_limit - current_used - 1,
    'message', 'Credit deducted successfully'
  );
END;
$$;
```

### reset_monthly_credits

Resets credits for free users (called by cron job).

```sql
CREATE OR REPLACE FUNCTION public.reset_monthly_credits()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.profiles
  SET credits_used = 0
  WHERE plan_type = 'free';
END;
$$;
```

### handle_new_user

Trigger function to create profile on signup.

```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (new.id, new.raw_user_meta_data ->> 'display_name');
  RETURN new;
END;
$$;
```

### update_updated_at_column

Trigger function for auto-updating timestamps.

```sql
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
```

---

## 🔄 Triggers

```sql
-- Auto-create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-update timestamps on profiles
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-update timestamps on presentations
CREATE TRIGGER update_presentations_updated_at
  BEFORE UPDATE ON public.presentations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-update timestamps on site_settings
CREATE TRIGGER update_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
```

---

## 🔒 RLS Policies

### profiles

```sql
-- Users can view their own profile
CREATE POLICY "Users can view their own profile"
ON public.profiles FOR SELECT
USING (auth.uid() = id);

-- Users can insert their own profile
CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = id);

-- Admins can update all profiles
CREATE POLICY "Admins can update all profiles"
ON public.profiles FOR UPDATE
USING (has_role(auth.uid(), 'admin'));
```

### presentations

```sql
-- Users can view their own presentations
CREATE POLICY "Users can view their own presentations"
ON public.presentations FOR SELECT
USING (auth.uid() = user_id);

-- Users can create their own presentations
CREATE POLICY "Users can create their own presentations"
ON public.presentations FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own presentations
CREATE POLICY "Users can update their own presentations"
ON public.presentations FOR UPDATE
USING (auth.uid() = user_id);

-- Users can delete their own presentations
CREATE POLICY "Users can delete their own presentations"
ON public.presentations FOR DELETE
USING (auth.uid() = user_id);
```

### user_roles

```sql
-- Users can view their own role
CREATE POLICY "Users can view their own role"
ON public.user_roles FOR SELECT
USING (auth.uid() = user_id);

-- Admins can view all roles
CREATE POLICY "Admins can view all roles"
ON public.user_roles FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- Admins can manage roles
CREATE POLICY "Admins can manage roles"
ON public.user_roles FOR ALL
USING (has_role(auth.uid(), 'admin'));
```

### admin_settings

```sql
-- Admins can select settings
CREATE POLICY "Admins can select settings"
ON public.admin_settings FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- Admins can manage settings
CREATE POLICY "Admins can manage settings"
ON public.admin_settings FOR ALL
USING (has_role(auth.uid(), 'admin'));
```

### site_settings

```sql
-- Anyone can view site settings
CREATE POLICY "Anyone can view site settings"
ON public.site_settings FOR SELECT
USING (true);

-- Admins can manage site settings
CREATE POLICY "Admins can manage site settings"
ON public.site_settings FOR ALL
USING (has_role(auth.uid(), 'admin'));
```

### contact_messages

```sql
-- Anyone can submit contact form
CREATE POLICY "Anyone can submit contact form"
ON public.contact_messages FOR INSERT
WITH CHECK (true);

-- Admins can view contact messages
CREATE POLICY "Admins can view contact messages"
ON public.contact_messages FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- Admins can update messages
CREATE POLICY "Admins can update messages"
ON public.contact_messages FOR UPDATE
USING (has_role(auth.uid(), 'admin'));

-- Admins can delete messages
CREATE POLICY "Admins can delete messages"
ON public.contact_messages FOR DELETE
USING (has_role(auth.uid(), 'admin'));
```

---

## 📦 Storage Buckets

```sql
-- Create slide-images bucket for user uploads
INSERT INTO storage.buckets (id, name, public)
VALUES ('slide-images', 'slide-images', true);

-- Allow authenticated users to upload images
CREATE POLICY "Users can upload slide images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'slide-images' 
  AND auth.role() = 'authenticated'
);

-- Allow public access to view images
CREATE POLICY "Anyone can view slide images"
ON storage.objects FOR SELECT
USING (bucket_id = 'slide-images');

-- Allow users to delete their own images
CREATE POLICY "Users can delete their images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'slide-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

---

## 📜 Complete Migration Script

Copy and run this complete script to set up the entire database:

```sql
-- ============================================
-- MYPPTAI - COMPLETE DATABASE MIGRATION
-- Run this in Supabase SQL Editor
-- ============================================

-- 1. CREATE ENUM
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

-- 2. CREATE TABLES
-- profiles
CREATE TABLE public.profiles (
  id UUID NOT NULL PRIMARY KEY,
  display_name TEXT,
  avatar_url TEXT,
  plan_type TEXT NOT NULL DEFAULT 'free',
  credits_used INTEGER NOT NULL DEFAULT 0,
  credits_limit INTEGER NOT NULL DEFAULT 3,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- presentations
CREATE TABLE public.presentations (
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

-- user_roles
CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  role app_role NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);

-- admin_settings
CREATE TABLE public.admin_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  value TEXT,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_by UUID
);

-- site_settings
CREATE TABLE public.site_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category TEXT NOT NULL,
  key TEXT NOT NULL,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_by UUID,
  UNIQUE(category, key)
);

-- contact_messages
CREATE TABLE public.contact_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 3. ENABLE RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.presentations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- 4. CREATE INDEXES
CREATE INDEX idx_profiles_plan_type ON public.profiles(plan_type);
CREATE INDEX idx_presentations_user_id ON public.presentations(user_id);
CREATE INDEX idx_presentations_created_at ON public.presentations(created_at DESC);
CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX idx_site_settings_category ON public.site_settings(category);
CREATE INDEX idx_contact_messages_read ON public.contact_messages(read);
CREATE INDEX idx_contact_messages_created_at ON public.contact_messages(created_at DESC);

-- 5. CREATE FUNCTIONS
-- has_role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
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
  RETURN COALESCE(result, jsonb_build_object('plan_type', 'free', 'credits_used', 0, 'credits_limit', 3, 'credits_remaining', 3, 'can_generate', true));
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

-- handle_new_user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (new.id, new.raw_user_meta_data ->> 'display_name');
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

-- 6. CREATE TRIGGERS
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_presentations_updated_at
  BEFORE UPDATE ON public.presentations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 7. CREATE RLS POLICIES
-- profiles policies
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can update all profiles" ON public.profiles FOR UPDATE USING (has_role(auth.uid(), 'admin'));

-- presentations policies
CREATE POLICY "Users can view their own presentations" ON public.presentations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own presentations" ON public.presentations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own presentations" ON public.presentations FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own presentations" ON public.presentations FOR DELETE USING (auth.uid() = user_id);

-- user_roles policies
CREATE POLICY "Users can view their own role" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all roles" ON public.user_roles FOR SELECT USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage roles" ON public.user_roles FOR ALL USING (has_role(auth.uid(), 'admin'));

-- admin_settings policies
CREATE POLICY "Admins can select settings" ON public.admin_settings FOR SELECT USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage settings" ON public.admin_settings FOR ALL USING (has_role(auth.uid(), 'admin'));

-- site_settings policies
CREATE POLICY "Anyone can view site settings" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Admins can manage site settings" ON public.site_settings FOR ALL USING (has_role(auth.uid(), 'admin'));

-- contact_messages policies
CREATE POLICY "Anyone can submit contact form" ON public.contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can view contact messages" ON public.contact_messages FOR SELECT USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update messages" ON public.contact_messages FOR UPDATE USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete messages" ON public.contact_messages FOR DELETE USING (has_role(auth.uid(), 'admin'));

-- 8. CREATE STORAGE BUCKET
INSERT INTO storage.buckets (id, name, public) VALUES ('slide-images', 'slide-images', true);

CREATE POLICY "Users can upload slide images" ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'slide-images' AND auth.role() = 'authenticated');

CREATE POLICY "Anyone can view slide images" ON storage.objects FOR SELECT
USING (bucket_id = 'slide-images');

CREATE POLICY "Users can delete their images" ON storage.objects FOR DELETE
USING (bucket_id = 'slide-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- ============================================
-- MIGRATION COMPLETE!
-- ============================================
```

---

## ✅ Verification Queries

Run these to verify your setup:

```sql
-- Check all tables exist
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';

-- Check all functions exist
SELECT routine_name FROM information_schema.routines WHERE routine_schema = 'public';

-- Check RLS is enabled
SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';

-- Check storage bucket exists
SELECT * FROM storage.buckets WHERE id = 'slide-images';
```
