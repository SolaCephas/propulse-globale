-- Create demo data starting with realistic property data
-- Since we can't insert into auth.users, we'll create properties owned by system/demo accounts

-- Insert 500 properties across 50 countries (10 each)
WITH countries AS (
  SELECT unnest(ARRAY[
    'United States', 'United Kingdom', 'France', 'Spain', 'Germany', 'Italy', 'Japan', 'China', 'India', 'Brazil',
    'Canada', 'Australia', 'Netherlands', 'Switzerland', 'Sweden', 'Norway', 'Denmark', 'Finland', 'Belgium', 'Austria',
    'Portugal', 'Greece', 'Ireland', 'New Zealand', 'Singapore', 'South Korea', 'Taiwan', 'Hong Kong', 'UAE', 'Saudi Arabia',
    'Mexico', 'Argentina', 'Chile', 'Colombia', 'Peru', 'South Africa', 'Nigeria', 'Egypt', 'Morocco', 'Kenya',
    'Thailand', 'Vietnam', 'Indonesia', 'Malaysia', 'Philippines', 'Turkey', 'Russia', 'Poland', 'Czech Republic', 'Hungary'
  ]) AS country_name,
  unnest(ARRAY[
    'New York', 'London', 'Paris', 'Madrid', 'Berlin', 'Rome', 'Tokyo', 'Beijing', 'Mumbai', 'São Paulo',
    'Toronto', 'Sydney', 'Amsterdam', 'Zurich', 'Stockholm', 'Oslo', 'Copenhagen', 'Helsinki', 'Brussels', 'Vienna',
    'Lisbon', 'Athens', 'Dublin', 'Auckland', 'Singapore', 'Seoul', 'Taipei', 'Hong Kong', 'Dubai', 'Riyadh',
    'Mexico City', 'Buenos Aires', 'Santiago', 'Bogotá', 'Lima', 'Cape Town', 'Lagos', 'Cairo', 'Casablanca', 'Nairobi',
    'Bangkok', 'Ho Chi Minh City', 'Jakarta', 'Kuala Lumpur', 'Manila', 'Istanbul', 'Moscow', 'Warsaw', 'Prague', 'Budapest'
  ]) AS city_name
),
property_data AS (
  SELECT 
    row_number() OVER () as rn,
    country_name,
    city_name,
    CASE 
      WHEN (row_number() OVER ()) % 4 = 1 THEN 'residential'
      WHEN (row_number() OVER ()) % 4 = 2 THEN 'commercial'
      WHEN (row_number() OVER ()) % 4 = 3 THEN 'land'
      ELSE 'off_plan'
    END::property_type as prop_type,
    CASE 
      WHEN (row_number() OVER ()) % 3 = 1 THEN 'validated'
      WHEN (row_number() OVER ()) % 3 = 2 THEN 'tokenized'
      ELSE 'active'
    END::property_status as prop_status
  FROM countries
),
expanded_properties AS (
  SELECT 
    pd.*,
    generate_series(1, 10) as property_num
  FROM property_data pd
)
INSERT INTO public.properties (
  id, owner_id, professional_id, title, description, address, city, country,
  property_type, status, latitude, longitude, total_area, built_area,
  bedrooms, bathrooms, year_built, estimated_value, validated_value,
  images, documents, created_at, updated_at
)
SELECT 
  gen_random_uuid(),
  gen_random_uuid(), -- Demo owner IDs
  CASE WHEN prop_status IN ('validated', 'tokenized', 'active') THEN gen_random_uuid() ELSE NULL END, -- Demo professional IDs
  CASE 
    WHEN prop_type = 'residential' THEN 'Luxury ' || property_num || '-Bedroom Apartment in ' || city_name
    WHEN prop_type = 'commercial' THEN 'Premium Office Building #' || property_num || ' in ' || city_name
    WHEN prop_type = 'land' THEN 'Development Plot ' || property_num || ' in ' || city_name
    ELSE 'Off-Plan Project ' || property_num || ' in ' || city_name
  END,
  CASE 
    WHEN prop_type = 'residential' THEN 'Stunning ' || property_num || '-bedroom apartment with modern amenities and city views in the heart of ' || city_name
    WHEN prop_type = 'commercial' THEN 'Grade A office space in prime location with excellent transport links and modern facilities'
    WHEN prop_type = 'land' THEN 'Prime development land with planning permission for mixed-use development in growing area'
    ELSE 'Exciting new development project with projected completion in 2025, featuring luxury amenities'
  END,
  (property_num * 100) || ' Main Street',
  city_name,
  country_name,
  prop_type,
  prop_status,
  (random() * 180 - 90)::numeric(10,6),
  (random() * 360 - 180)::numeric(10,6),
  (500 + random() * 2000)::numeric(10,2),
  CASE WHEN prop_type != 'land' THEN (300 + random() * 1500)::numeric(10,2) ELSE NULL END,
  CASE WHEN prop_type = 'residential' THEN (1 + random() * 5)::integer ELSE NULL END,
  CASE WHEN prop_type = 'residential' THEN (1 + random() * 4)::integer ELSE NULL END,
  CASE WHEN prop_type != 'off_plan' THEN (1980 + random() * 40)::integer ELSE NULL END,
  (100000 + random() * 2000000)::numeric(12,2),
  CASE WHEN prop_status IN ('validated', 'tokenized', 'active') THEN (90000 + random() * 2100000)::numeric(12,2) ELSE NULL END,
  ARRAY['/property-1.jpg', '/property-2.jpg', '/property-3.jpg'],
  ARRAY['deed.pdf', 'survey.pdf', 'valuation.pdf'],
  now() - interval '1 day' * (random() * 365),
  now() - interval '1 hour' * (random() * 24)
FROM expanded_properties;

-- Create property tokens for tokenized and active properties
INSERT INTO public.property_tokens (
  property_id, token_name, token_symbol, total_supply, price_per_token, available_supply, blockchain_address, contract_address
)
SELECT 
  p.id,
  'REAM-' || UPPER(LEFT(p.city, 3)) || '-' || LPAD(ROW_NUMBER() OVER (ORDER BY p.created_at)::text, 3, '0'),
  'REAM' || LPAD(ROW_NUMBER() OVER (ORDER BY p.created_at)::text, 3, '0'),
  (1000 + random() * 9000)::numeric(10,0),
  (50 + random() * 950)::numeric(8,2),
  (100 + random() * 900)::numeric(10,0),
  '0x' || md5(random()::text || clock_timestamp()::text),
  '0x' || md5(random()::text || clock_timestamp()::text || 'contract')
FROM public.properties p
WHERE p.status IN ('tokenized', 'active');