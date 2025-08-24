-- Create a function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_roles.user_id = $1
      AND role = 'admin'
  )
$$;

-- Create admin policies for user_roles table
CREATE POLICY "Admins can manage all roles"
ON public.user_roles
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Create admin policies for profiles table  
CREATE POLICY "Admins can view all profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (public.is_admin());

CREATE POLICY "Admins can update all profiles"
ON public.profiles
FOR UPDATE  
TO authenticated
USING (public.is_admin());

-- Create admin policies for properties table
CREATE POLICY "Admins can manage all properties"
ON public.properties
FOR ALL
TO authenticated
USING (public.is_admin());

-- Create admin policies for investments table
CREATE POLICY "Admins can view all investments"
ON public.investments
FOR SELECT
TO authenticated
USING (public.is_admin());

-- Create admin policies for professional_validations table
CREATE POLICY "Admins can manage all validations"
ON public.professional_validations
FOR ALL
TO authenticated
USING (public.is_admin());