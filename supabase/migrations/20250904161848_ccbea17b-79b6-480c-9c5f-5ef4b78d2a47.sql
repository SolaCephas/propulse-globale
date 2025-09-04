-- Grant all roles to cephasproductions@gmail.com for testing purposes
INSERT INTO public.user_roles (user_id, role) 
VALUES 
  ('07196374-3de2-44ca-bfd7-f2f40f27cfc4', 'professional'),
  ('07196374-3de2-44ca-bfd7-f2f40f27cfc4', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;