-- Add explicit SELECT policy for admin_settings table
-- This ensures only admins can read configuration data

CREATE POLICY "Admins can select settings"
ON public.admin_settings
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));