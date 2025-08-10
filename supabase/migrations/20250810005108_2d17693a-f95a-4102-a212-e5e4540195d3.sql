-- Create sample users and their portfolios
-- Note: In production, users would be created through Supabase Auth, but for demo purposes we'll create sample data

-- First, let's create some sample profiles and user roles
-- Professional user (Pro1)
INSERT INTO public.profiles (user_id, email, full_name, phone, address, city, country) VALUES 
('00000000-0000-0000-0000-000000000001', 'pro1@ream.com', 'Professional One', '+1-555-0101', '123 Professional St', 'Lagos', 'Nigeria');

INSERT INTO public.user_roles (user_id, role) VALUES 
('00000000-0000-0000-0000-000000000001', 'professional');

-- Owner user (owner1)  
INSERT INTO public.profiles (user_id, email, full_name, phone, address, city, country) VALUES 
('00000000-0000-0000-0000-000000000002', 'owner1@ream.com', 'Owner One', '+1-555-0102', '456 Owner Ave', 'Abuja', 'Nigeria');

INSERT INTO public.user_roles (user_id, role) VALUES 
('00000000-0000-0000-0000-000000000002', 'owner');

-- Investor user (Investor1)
INSERT INTO public.profiles (user_id, email, full_name, phone, address, city, country) VALUES 
('00000000-0000-0000-0000-000000000003', 'investor1@ream.com', 'Investor One', '+1-555-0103', '789 Investment Blvd', 'Port Harcourt', 'Nigeria');

INSERT INTO public.user_roles (user_id, role) VALUES 
('00000000-0000-0000-0000-000000000003', 'investor');

-- Create 10 properties for Professional user (validated properties)
INSERT INTO public.properties (id, owner_id, professional_id, title, description, address, city, country, property_type, status, total_area, built_area, bedrooms, bathrooms, year_built, estimated_value, validated_value, images) VALUES
('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Luxury Villa in Victoria Island', 'Modern 5-bedroom villa with ocean view', '15 Ademola Street', 'Lagos', 'Nigeria', 'residential', 'verified', 750.00, 600.00, 5, 4, 2020, 850000000.00, 820000000.00, ARRAY['villa1.jpg', 'villa1_2.jpg']),
('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Commercial Plaza Ikeja', 'Multi-story commercial building', '42 Allen Avenue', 'Lagos', 'Nigeria', 'commercial', 'verified', 2000.00, 1800.00, 0, 8, 2018, 1500000000.00, 1480000000.00, ARRAY['plaza1.jpg']),
('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Warehouse in Apapa', 'Industrial warehouse facility', '88 Warehouse Road', 'Lagos', 'Nigeria', 'industrial', 'verified', 5000.00, 4500.00, 0, 2, 2015, 750000000.00, 720000000.00, ARRAY['warehouse1.jpg']),
('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Apartment Complex Lekki', '20-unit residential complex', '12 Chevron Drive', 'Lagos', 'Nigeria', 'residential', 'tokenized', 3000.00, 2800.00, 40, 20, 2019, 2000000000.00, 1950000000.00, ARRAY['complex1.jpg']),
('10000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Office Building Abuja', 'Modern office tower', '25 Central Business District', 'Abuja', 'Nigeria', 'commercial', 'verified', 1500.00, 1400.00, 0, 12, 2021, 1200000000.00, 1180000000.00, ARRAY['office1.jpg']),
('10000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Retail Shop Surulere', 'Prime retail location', '33 Bode Thomas Street', 'Lagos', 'Nigeria', 'commercial', 'verified', 200.00, 180.00, 0, 1, 2017, 150000000.00, 145000000.00, ARRAY['retail1.jpg']),
('10000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Family Home Ikeja GRA', 'Beautiful family residence', '7 Awolowo Road', 'Lagos', 'Nigeria', 'residential', 'tokenized', 600.00, 500.00, 4, 3, 2016, 350000000.00, 340000000.00, ARRAY['home1.jpg']),
('10000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Mixed Use Development', 'Residential and commercial mix', '19 Herbert Macaulay Way', 'Lagos', 'Nigeria', 'mixed', 'verified', 4000.00, 3600.00, 30, 18, 2022, 2500000000.00, 2450000000.00, ARRAY['mixed1.jpg']),
('10000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Duplex in Magodo', 'Semi-detached duplex', '45 CMD Road', 'Lagos', 'Nigeria', 'residential', 'verified', 400.00, 350.00, 3, 2, 2019, 200000000.00, 195000000.00, ARRAY['duplex1.jpg']),
('10000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Land in Ibeju-Lekki', 'Undeveloped commercial land', 'Lekki Free Trade Zone', 'Lagos', 'Nigeria', 'land', 'verified', 10000.00, 0.00, 0, 0, 0, 500000000.00, 480000000.00, ARRAY['land1.jpg']);

-- Create property tokens for the tokenized properties
INSERT INTO public.property_tokens (property_id, token_name, token_symbol, total_supply, available_supply, price_per_token) VALUES
('10000000-0000-0000-0000-000000000004', 'Lekki Complex Token', 'LCT', 10000.00, 7500.00, 195000.00),
('10000000-0000-0000-0000-000000000007', 'Ikeja Home Token', 'IHT', 5000.00, 3200.00, 68000.00);

-- Create some professional validations
INSERT INTO public.professional_validations (professional_id, property_id, estimated_value, validation_report, status, completed_at) VALUES
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 820000000.00, 'Property verified with excellent structural integrity and prime location value.', 'completed', now()),
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', 1480000000.00, 'Commercial property shows strong rental yields and strategic location benefits.', 'completed', now()),
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000003', 720000000.00, 'Industrial facility meets all safety standards with good transportation access.', 'completed', now()),
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000004', 1950000000.00, 'Excellent apartment complex with high occupancy rates and modern amenities.', 'completed', now()),
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000005', 1180000000.00, 'Prime office location with modern infrastructure and good accessibility.', 'completed', now());

-- Create some sample investments for the investor
INSERT INTO public.investments (investor_id, property_id, token_id, tokens_purchased, price_per_token, total_amount) VALUES
('00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000004', (SELECT id FROM property_tokens WHERE property_id = '10000000-0000-0000-0000-000000000004'), 100.00, 195000.00, 19500000.00),
('00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000007', (SELECT id FROM property_tokens WHERE property_id = '10000000-0000-0000-0000-000000000007'), 50.00, 68000.00, 3400000.00);

-- Create some sample transactions
INSERT INTO public.transactions (user_id, property_id, transaction_type, amount, status, completed_at) VALUES
('00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000004', 'investment', 19500000.00, 'completed', now()),
('00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000007', 'investment', 3400000.00, 'completed', now());

-- Create some verification documents for all users
INSERT INTO public.verification_documents (user_id, document_type, document_url, status, verified_at, verified_by) VALUES
('00000000-0000-0000-0000-000000000001', 'id_card', 'pro1_id.pdf', 'approved', now(), '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000001', 'professional_license', 'pro1_license.pdf', 'approved', now(), '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000001', 'address_proof', 'pro1_address.pdf', 'approved', now(), '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000002', 'id_card', 'owner1_id.pdf', 'approved', now(), '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000002', 'property_deed', 'owner1_deed.pdf', 'approved', now(), '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000002', 'address_proof', 'owner1_address.pdf', 'approved', now(), '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000003', 'id_card', 'investor1_id.pdf', 'approved', now(), '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000003', 'address_proof', 'investor1_address.pdf', 'approved', now(), '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000003', 'source_of_funds', 'investor1_funds.pdf', 'approved', now(), '00000000-0000-0000-0000-000000000001');