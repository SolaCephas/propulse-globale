-- Fix Security Definer view issue
DROP VIEW IF EXISTS public.properties_public CASCADE;

-- Recreate without SECURITY DEFINER (use SECURITY INVOKER by default)
CREATE VIEW public.properties_public 
WITH (security_invoker = true) AS
SELECT 
  id,
  title,
  description,
  property_type,
  address,
  city,
  country,
  latitude,
  longitude,
  total_area,
  built_area,
  bedrooms,
  bathrooms,
  year_built,
  estimated_value,
  validated_value,
  images,
  status,
  created_at,
  listed_since,
  pre_tokenization_interest_count,
  completion_percentage
FROM public.properties
WHERE status IN ('verified', 'tokenized', 'listed');

GRANT SELECT ON public.properties_public TO authenticated;
GRANT SELECT ON public.properties_public TO anon;