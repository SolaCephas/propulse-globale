-- Create a sample 10-hectare mixed-use development project
-- with various property types: commercial, residential, flats

-- Insert the main project
INSERT INTO investment_projects (
  id,
  title,
  description,
  location,
  property_type,
  project_type,
  target_funding,
  current_funding,
  total_shares,
  available_shares,
  rt_price_per_share,
  expected_roi,
  project_duration_months,
  status
) VALUES (
  '00000000-0000-0000-0000-000000000001'::uuid,
  'Summit Gardens Mixed-Use Development',
  'A comprehensive 10-hectare mixed-use development featuring luxury residential units, commercial spaces, modern apartments, and premium amenities including clubhouse, terraces, and landscaped gardens. Planning density optimized for sustainable living.',
  'Nairobi, Kenya',
  'Mixed Use',
  'development',
  50000000,
  0,
  5000000,
  5000000,
  10.00,
  12.5,
  48,
  'open'
) ON CONFLICT (id) DO NOTHING;

-- Create 12-floor apartment building with various unit types
INSERT INTO floor_plans (project_id, floor_number, floor_name, total_units, available_units, svg_data)
SELECT 
  '00000000-0000-0000-0000-000000000001'::uuid,
  floor_num,
  CASE 
    WHEN floor_num = 1 THEN 'Ground Floor - Commercial'
    WHEN floor_num = 12 THEN 'Penthouse Level'
    ELSE 'Floor ' || floor_num
  END,
  CASE WHEN floor_num = 1 THEN 4 ELSE 8 END,
  CASE WHEN floor_num = 1 THEN 4 ELSE 8 END,
  '<svg viewBox="0 0 800 600"><rect x="0" y="0" width="800" height="600" fill="#f0f0f0"/></svg>'
FROM generate_series(1, 12) AS floor_num;

-- Apartment units for floors 2-12 (residential)
INSERT INTO apartment_units (
  project_id,
  floor_number,
  unit_number,
  unit_type,
  bedrooms,
  bathrooms,
  area_sqm,
  price_usd,
  status,
  features,
  coordinates
)
SELECT
  '00000000-0000-0000-0000-000000000001'::uuid,
  floor_num,
  'U' || floor_num || LPAD(unit_num::text, 2, '0'),
  CASE 
    WHEN floor_num = 12 THEN 'Penthouse'
    WHEN unit_num <= 2 THEN '3BR Deluxe'
    WHEN unit_num <= 6 THEN '2BR Standard'
    ELSE '1BR Studio'
  END,
  CASE 
    WHEN floor_num = 12 THEN 4
    WHEN unit_num <= 2 THEN 3
    WHEN unit_num <= 6 THEN 2
    ELSE 1
  END,
  CASE 
    WHEN floor_num = 12 THEN 3.5
    WHEN unit_num <= 2 THEN 2.5
    WHEN unit_num <= 6 THEN 2
    ELSE 1
  END,
  CASE 
    WHEN floor_num = 12 THEN 250
    WHEN unit_num <= 2 THEN 180
    WHEN unit_num <= 6 THEN 120
    ELSE 75
  END,
  CASE 
    WHEN floor_num = 12 THEN 850000
    WHEN unit_num <= 2 THEN 450000
    WHEN unit_num <= 6 THEN 320000
    ELSE 180000
  END,
  'available'::plot_status,
  CASE 
    WHEN floor_num = 12 THEN ARRAY['Private Terrace', 'Smart Home', 'Panoramic Views', 'Private Pool']
    WHEN unit_num <= 2 THEN ARRAY['Balcony', 'Smart Home', 'Premium Finishes']
    WHEN unit_num <= 6 THEN ARRAY['Balcony', 'Modern Kitchen']
    ELSE ARRAY['Efficient Layout', 'Modern Finishes']
  END,
  jsonb_build_object(
    'x', (unit_num - 1) * 100,
    'y', floor_num * 50,
    'width', 80,
    'height', 40
  )
FROM generate_series(2, 12) AS floor_num
CROSS JOIN generate_series(1, 8) AS unit_num;

-- Ground floor commercial units
INSERT INTO apartment_units (
  project_id,
  floor_number,
  unit_number,
  unit_type,
  bedrooms,
  bathrooms,
  area_sqm,
  price_usd,
  status,
  features,
  coordinates
)
VALUES
  ('00000000-0000-0000-0000-000000000001'::uuid, 1, 'C01', 'Retail Space', 0, 2, 200, 650000, 'available'::plot_status, ARRAY['High Ceiling', 'Display Windows', 'Loading Bay'], '{"x": 0, "y": 0, "width": 180, "height": 80}'),
  ('00000000-0000-0000-0000-000000000001'::uuid, 1, 'C02', 'Restaurant Space', 0, 3, 250, 750000, 'available'::plot_status, ARRAY['Commercial Kitchen', 'Outdoor Seating', 'Ventilation System'], '{"x": 200, "y": 0, "width": 220, "height": 80}'),
  ('00000000-0000-0000-0000-000000000001'::uuid, 1, 'C03', 'Office Space', 0, 2, 180, 580000, 'available'::plot_status, ARRAY['Open Plan', 'Meeting Rooms', 'Parking'], '{"x": 440, "y": 0, "width": 160, "height": 80}'),
  ('00000000-0000-0000-0000-000000000001'::uuid, 1, 'C04', 'Gym & Spa', 0, 4, 300, 920000, 'reserved'::plot_status, ARRAY['Equipment Included', 'Sauna', 'Changing Rooms'], '{"x": 620, "y": 0, "width": 180, "height": 80}');

-- Land plots for townhouses and villas
INSERT INTO plots (
  project_id,
  plot_number,
  plot_type,
  area_sqm,
  price_usd,
  status,
  features,
  coordinates
)
SELECT
  '00000000-0000-0000-0000-000000000001'::uuid,
  'P' || LPAD(plot_num::text, 3, '0'),
  CASE 
    WHEN plot_num <= 10 THEN 'Villa Plot'
    WHEN plot_num <= 30 THEN 'Townhouse Plot'
    ELSE 'Standard Residential'
  END,
  CASE 
    WHEN plot_num <= 10 THEN 800
    WHEN plot_num <= 30 THEN 400
    ELSE 250
  END,
  CASE 
    WHEN plot_num <= 10 THEN 380000
    WHEN plot_num <= 30 THEN 220000
    ELSE 150000
  END,
  CASE 
    WHEN plot_num % 7 = 0 THEN 'sold'::plot_status
    WHEN plot_num % 5 = 0 THEN 'reserved'::plot_status
    ELSE 'available'::plot_status
  END,
  CASE 
    WHEN plot_num <= 10 THEN ARRAY['Corner Plot', 'Garden Space', 'Premium Location']
    WHEN plot_num <= 30 THEN ARRAY['Gated Community', 'Shared Amenities']
    ELSE ARRAY['Access Road', 'Utilities Connected']
  END,
  jsonb_build_object(
    'points', 
    format('M %s %s L %s %s L %s %s L %s %s Z',
      (plot_num % 10) * 80, (plot_num / 10) * 60,
      (plot_num % 10) * 80 + 70, (plot_num / 10) * 60,
      (plot_num % 10) * 80 + 70, (plot_num / 10) * 60 + 50,
      (plot_num % 10) * 80, (plot_num / 10) * 60 + 50
    )
  )
FROM generate_series(1, 50) AS plot_num;

-- Add contribution tracking
ALTER TABLE apartment_units ADD COLUMN IF NOT EXISTS contributions_usd numeric DEFAULT 0;
ALTER TABLE apartment_units ADD COLUMN IF NOT EXISTS contribution_percentage numeric DEFAULT 0;
ALTER TABLE plots ADD COLUMN IF NOT EXISTS contributions_usd numeric DEFAULT 0;
ALTER TABLE plots ADD COLUMN IF NOT EXISTS contribution_percentage numeric DEFAULT 0;

-- Contribution tracking trigger
CREATE OR REPLACE FUNCTION update_contribution_status()
RETURNS TRIGGER AS $$
BEGIN
  NEW.contribution_percentage := (NEW.contributions_usd / NEW.price_usd) * 100;
  
  IF NEW.contribution_percentage >= 60 AND OLD.status = 'available'::plot_status THEN
    NEW.status := 'reserved'::plot_status;
    NEW.reserved_at := now();
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS apartment_units_contribution_trigger ON apartment_units;
CREATE TRIGGER apartment_units_contribution_trigger
BEFORE UPDATE ON apartment_units
FOR EACH ROW
WHEN (OLD.contributions_usd IS DISTINCT FROM NEW.contributions_usd)
EXECUTE FUNCTION update_contribution_status();

DROP TRIGGER IF EXISTS plots_contribution_trigger ON plots;
CREATE TRIGGER plots_contribution_trigger
BEFORE UPDATE ON plots
FOR EACH ROW
WHEN (OLD.contributions_usd IS DISTINCT FROM NEW.contributions_usd)
EXECUTE FUNCTION update_contribution_status();

-- Simulate contributions
UPDATE apartment_units 
SET contributions_usd = price_usd * (random() * 0.8)
WHERE project_id = '00000000-0000-0000-0000-000000000001'::uuid 
  AND floor_number BETWEEN 2 AND 6;

UPDATE plots 
SET contributions_usd = price_usd * (random() * 0.75)
WHERE project_id = '00000000-0000-0000-0000-000000000001'::uuid 
  AND SUBSTRING(plot_number FROM 2)::int <= 20;