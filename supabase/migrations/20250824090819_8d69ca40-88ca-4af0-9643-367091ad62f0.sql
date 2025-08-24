-- Add unique constraint to user_roles table for ON CONFLICT to work
ALTER TABLE public.user_roles ADD CONSTRAINT user_roles_user_id_role_unique UNIQUE (user_id, role);

-- Function to grant admin privileges to a specific user
CREATE OR REPLACE FUNCTION public.grant_admin_access(target_email text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    target_user_id uuid;
BEGIN
    -- Get user id from profiles table
    SELECT user_id INTO target_user_id 
    FROM public.profiles 
    WHERE email = target_email;
    
    IF target_user_id IS NOT NULL THEN
        -- Insert or update admin role
        INSERT INTO public.user_roles (user_id, role) 
        VALUES (target_user_id, 'admin')
        ON CONFLICT (user_id, role) DO NOTHING;
        
        RETURN target_user_id;
    END IF;
    
    RETURN NULL;
END;
$$;