-- Add quota tracking columns to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS plan_type text NOT NULL DEFAULT 'free',
ADD COLUMN IF NOT EXISTS credits_used integer NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS credits_limit integer NOT NULL DEFAULT 3;

-- Create a security definer function to check if user has remaining credits
CREATE OR REPLACE FUNCTION public.check_user_quota(user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result jsonb;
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

-- Create a security definer function to deduct a credit
CREATE OR REPLACE FUNCTION public.deduct_user_credit(user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result jsonb;
  current_used integer;
  current_limit integer;
  current_plan text;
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

-- Create a function to reset monthly credits for free users (can be called by a scheduled job)
CREATE OR REPLACE FUNCTION public.reset_monthly_credits()
RETURNS void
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

-- Grant execute permissions on the functions
GRANT EXECUTE ON FUNCTION public.check_user_quota(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.deduct_user_credit(uuid) TO authenticated;