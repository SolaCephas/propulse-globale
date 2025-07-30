-- Insert demo countries (50 countries)
INSERT INTO public.profiles (user_id, email, full_name, phone, address, city, country, date_of_birth) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'john.doe@ream.com', 'John Doe', '+1-555-0101', '123 Main St', 'New York', 'United States', '1985-06-15'),
('550e8400-e29b-41d4-a716-446655440002', 'sarah.smith@ream.com', 'Sarah Smith', '+44-20-7946-0958', '456 Oxford St', 'London', 'United Kingdom', '1990-03-22'),
('550e8400-e29b-41d4-a716-446655440003', 'pierre.martin@ream.com', 'Pierre Martin', '+33-1-42-86-83-26', '789 Champs Élysées', 'Paris', 'France', '1988-11-10'),
('550e8400-e29b-41d4-a716-446655440004', 'maria.garcia@ream.com', 'Maria Garcia', '+34-91-123-4567', 'Gran Vía 123', 'Madrid', 'Spain', '1992-07-03'),
('550e8400-e29b-41d4-a716-446655440005', 'hans.mueller@ream.com', 'Hans Mueller', '+49-30-12345678', 'Unter den Linden 1', 'Berlin', 'Germany', '1987-02-18'),
('550e8400-e29b-41d4-a716-446655440006', 'yuki.tanaka@ream.com', 'Yuki Tanaka', '+81-3-1234-5678', 'Shibuya 2-1-1', 'Tokyo', 'Japan', '1991-09-12'),
('550e8400-e29b-41d4-a716-446655440007', 'luca.rossi@ream.com', 'Luca Rossi', '+39-06-12345678', 'Via Roma 456', 'Rome', 'Italy', '1989-04-25'),
('550e8400-e29b-41d4-a716-446655440008', 'anna.kowalski@ream.com', 'Anna Kowalski', '+48-22-123-4567', 'Nowy Świat 789', 'Warsaw', 'Poland', '1993-12-08'),
('550e8400-e29b-41d4-a716-446655440009', 'raj.patel@ream.com', 'Raj Patel', '+91-11-2345-6789', 'Connaught Place 321', 'New Delhi', 'India', '1986-01-30'),
('550e8400-e29b-41d4-a716-446655440010', 'chen.wei@ream.com', 'Chen Wei', '+86-10-1234-5678', 'Wangfujing Street 654', 'Beijing', 'China', '1994-05-17');

-- Insert user roles for the demo users
INSERT INTO public.user_roles (user_id, role) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'admin'),
('550e8400-e29b-41d4-a716-446655440002', 'professional'),
('550e8400-e29b-41d4-a716-446655440003', 'professional'),
('550e8400-e29b-41d4-a716-446655440004', 'guest'),
('550e8400-e29b-41d4-a716-446655440005', 'guest'),
('550e8400-e29b-41d4-a716-446655440006', 'guest'),
('550e8400-e29b-41d4-a716-446655440007', 'guest'),
('550e8400-e29b-41d4-a716-446655440008', 'guest'),
('550e8400-e29b-41d4-a716-446655440009', 'guest'),
('550e8400-e29b-41d4-a716-446655440010', 'guest');

-- Insert 500 properties (10 properties across 50 countries)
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
  images, documents
)
SELECT 
  gen_random_uuid(),
  CASE WHEN property_num % 10 = 0 THEN '550e8400-e29b-41d4-a716-446655440010' ELSE '550e8400-e29b-41d4-a716-44665544000' || (property_num % 10) END,
  CASE WHEN prop_status IN ('validated', 'tokenized', 'active') THEN '550e8400-e29b-41d4-a716-446655440002' ELSE NULL END,
  CASE 
    WHEN prop_type = 'residential' THEN 'Luxury ' || property_num || '-Bedroom Apartment in ' || city_name
    WHEN prop_type = 'commercial' THEN 'Premium Office Building #' || property_num || ' in ' || city_name
    WHEN prop_type = 'land' THEN 'Development Plot ' || property_num || ' in ' || city_name
    ELSE 'Off-Plan Project ' || property_num || ' in ' || city_name
  END,
  CASE 
    WHEN prop_type = 'residential' THEN 'Stunning ' || property_num || '-bedroom apartment with modern amenities and city views'
    WHEN prop_type = 'commercial' THEN 'Grade A office space in prime location with excellent transport links'
    WHEN prop_type = 'land' THEN 'Prime development land with planning permission for mixed-use development'
    ELSE 'Exciting new development project with projected completion in 2025'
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
  CASE WHEN prop_status IN ('validated', 'tokenized', 'active') THEN (100000 + random() * 2000000)::numeric(12,2) ELSE NULL END,
  ARRAY['/property-1.jpg', '/property-2.jpg', '/property-3.jpg'],
  ARRAY['deed.pdf', 'survey.pdf', 'valuation.pdf']
FROM expanded_properties;

-- Create property tokens for tokenized and active properties
INSERT INTO public.property_tokens (
  property_id, token_name, token_symbol, total_supply, price_per_token, available_supply, blockchain_address, contract_address
)
SELECT 
  p.id,
  'REAM-' || UPPER(LEFT(p.city, 3)) || '-' || ROW_NUMBER() OVER (ORDER BY p.created_at),
  'REAM' || ROW_NUMBER() OVER (ORDER BY p.created_at),
  (100 + random() * 9900)::numeric(10,0),
  (10 + random() * 990)::numeric(8,2),
  (50 + random() * 500)::numeric(10,0),
  '0x' || md5(random()::text || clock_timestamp()::text),
  '0x' || md5(random()::text || clock_timestamp()::text || 'contract')
FROM public.properties p
WHERE p.status IN ('tokenized', 'active');

-- Create investments for some properties
INSERT INTO public.investments (
  investor_id, property_id, token_id, tokens_purchased, price_per_token, total_amount, transaction_hash
)
SELECT 
  profiles.user_id,
  pt.property_id,
  pt.id,
  (1 + random() * 50)::numeric(10,0),
  pt.price_per_token,
  (1 + random() * 50)::numeric(10,0) * pt.price_per_token,
  '0x' || md5(random()::text || clock_timestamp()::text || 'tx')
FROM public.property_tokens pt
CROSS JOIN (
  SELECT user_id FROM public.profiles 
  WHERE user_id != '550e8400-e29b-41d4-a716-446655440001' 
  AND user_id != '550e8400-e29b-41d4-a716-446655440002'
  LIMIT 5
) profiles
WHERE random() < 0.3;

-- Create transactions
INSERT INTO public.transactions (
  user_id, property_id, transaction_type, amount, currency, status, transaction_hash
)
SELECT 
  i.investor_id,
  i.property_id,
  'buy'::transaction_type,
  i.total_amount,
  'USD',
  CASE WHEN random() < 0.9 THEN 'completed' ELSE 'pending' END,
  i.transaction_hash
FROM public.investments i;

-- Add some sell transactions
INSERT INTO public.transactions (
  user_id, property_id, transaction_type, amount, currency, status, transaction_hash
)
SELECT 
  i.investor_id,
  i.property_id,
  'sell'::transaction_type,
  i.total_amount * 1.1,
  'USD',
  'completed',
  '0x' || md5(random()::text || clock_timestamp()::text || 'sell')
FROM public.investments i
WHERE random() < 0.2;

-- Create professional validations
INSERT INTO public.professional_validations (
  property_id, professional_id, estimated_value, status, validation_report, validation_documents
)
SELECT 
  p.id,
  '550e8400-e29b-41d4-a716-446655440002',
  p.estimated_value,
  CASE 
    WHEN p.status IN ('validated', 'tokenized', 'active') THEN 'approved'::verification_status
    WHEN random() < 0.8 THEN 'approved'::verification_status
    ELSE 'pending'::verification_status
  END,
  'Professional valuation completed. Property meets all regulatory requirements and market standards.',
  ARRAY['valuation_report.pdf', 'structural_survey.pdf', 'legal_review.pdf']
FROM public.properties p
WHERE p.professional_id IS NOT NULL;

-- Create verification documents for users
INSERT INTO public.verification_documents (
  user_id, document_type, document_url, status, notes, verified_by
)
SELECT 
  p.user_id,
  CASE WHEN random() < 0.5 THEN 'passport' ELSE 'driving_license' END,
  '/documents/' || p.user_id || '_id.pdf',
  CASE WHEN random() < 0.8 THEN 'approved'::verification_status ELSE 'pending'::verification_status END,
  'Document verification completed successfully',
  '550e8400-e29b-41d4-a716-446655440001'
FROM public.profiles p
WHERE p.user_id != '550e8400-e29b-41d4-a716-446655440001';