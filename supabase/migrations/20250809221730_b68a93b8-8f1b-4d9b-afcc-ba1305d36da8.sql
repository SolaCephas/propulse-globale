-- Add 'owner' role to the user_role enum
ALTER TYPE user_role ADD VALUE 'owner';

-- Update the default role assignment in handle_new_user function to be more flexible
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name)
  VALUES (
    NEW.id, 
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name')
  );
  
  -- Default to investor role, but allow role to be specified in metadata
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data ->> 'role', 'investor')::user_role);
  
  RETURN NEW;
END;
$function$;