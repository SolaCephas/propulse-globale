-- Add owner role to the user_roles table
INSERT INTO public.user_roles (user_id, role) 
VALUES 
  ('07196374-3de2-44ca-bfd7-f2f40f27cfc4', 'owner')
ON CONFLICT (user_id, role) DO NOTHING;