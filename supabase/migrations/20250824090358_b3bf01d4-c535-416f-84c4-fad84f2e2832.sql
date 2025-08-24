-- Add admin role to user_role enum
ALTER TYPE user_role ADD VALUE 'admin';

-- Create an admin user role function for development
CREATE OR REPLACE FUNCTION public.create_admin_user(admin_email text, admin_password text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    admin_user_id uuid;
BEGIN
    -- This is for development purposes only
    -- In production, this should be handled differently
    
    -- Insert the admin role for any user with email 'admin@ream.dev'
    IF admin_email = 'admin@ream.dev' THEN
        -- Get user id if exists
        SELECT id INTO admin_user_id FROM auth.users WHERE email = admin_email;
        
        IF admin_user_id IS NOT NULL THEN
            -- Update or insert admin role
            INSERT INTO public.user_roles (user_id, role) 
            VALUES (admin_user_id, 'admin')
            ON CONFLICT (user_id, role) DO NOTHING;
        END IF;
    END IF;
    
    RETURN admin_user_id;
END;
$$;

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