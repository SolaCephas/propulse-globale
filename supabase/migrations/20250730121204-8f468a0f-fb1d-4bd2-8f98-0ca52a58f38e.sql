-- Add missing types (skip user_role since it exists)
CREATE TYPE IF NOT EXISTS public.property_type AS ENUM ('land', 'residential', 'commercial', 'off_plan');
CREATE TYPE IF NOT EXISTS public.property_status AS ENUM ('draft', 'pending_validation', 'validated', 'tokenized', 'active', 'inactive');
CREATE TYPE IF NOT EXISTS public.verification_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE IF NOT EXISTS public.transaction_type AS ENUM ('buy', 'sell', 'dividend', 'fee');

-- Update existing functions with correct search_path
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role user_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS user_role
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.user_roles WHERE user_id = auth.uid() LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name)
  VALUES (
    NEW.id, 
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name')
  );
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'guest');
  
  RETURN NEW;
END;
$$;