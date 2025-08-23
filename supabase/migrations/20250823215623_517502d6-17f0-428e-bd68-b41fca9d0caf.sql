-- Create 5 Professional Users
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data)
VALUES 
  ('00000000-0000-0000-0000-000000000001', 'pro1@reamplatform.com', crypt('Pro1Pass123!', gen_salt('bf')), now(), now(), now(), '{"full_name": "Alexandra Chen", "role": "professional"}'),
  ('00000000-0000-0000-0000-000000000002', 'pro2@reamplatform.com', crypt('Pro2Pass123!', gen_salt('bf')), now(), now(), now(), '{"full_name": "Marcus Rodriguez", "role": "professional"}'),
  ('00000000-0000-0000-0000-000000000003', 'pro3@reamplatform.com', crypt('Pro3Pass123!', gen_salt('bf')), now(), now(), now(), '{"full_name": "Sarah Johnson", "role": "professional"}'),
  ('00000000-0000-0000-0000-000000000004', 'pro4@reamplatform.com', crypt('Pro4Pass123!', gen_salt('bf')), now(), now(), now(), '{"full_name": "David Kumar", "role": "professional"}'),
  ('00000000-0000-0000-0000-000000000005', 'pro5@reamplatform.com', crypt('Pro5Pass123!', gen_salt('bf')), now(), now(), now(), '{"full_name": "Emma Thompson", "role": "professional"}');

-- Create 10 Property Owner Users
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data)
VALUES 
  ('00000000-0000-0000-0001-000000000001', 'owner1@reamplatform.com', crypt('Owner1Pass123!', gen_salt('bf')), now(), now(), now(), '{"full_name": "James Wellington", "role": "owner"}'),
  ('00000000-0000-0000-0001-000000000002', 'owner2@reamplatform.com', crypt('Owner2Pass123!', gen_salt('bf')), now(), now(), now(), '{"full_name": "Victoria Sterling", "role": "owner"}'),
  ('00000000-0000-0000-0001-000000000003', 'owner3@reamplatform.com', crypt('Owner3Pass123!', gen_salt('bf')), now(), now(), now(), '{"full_name": "Roberto Castellano", "role": "owner"}'),
  ('00000000-0000-0000-0001-000000000004', 'owner4@reamplatform.com', crypt('Owner4Pass123!', gen_salt('bf')), now(), now(), now(), '{"full_name": "Amelia Blackwood", "role": "owner"}'),
  ('00000000-0000-0000-0001-000000000005', 'owner5@reamplatform.com', crypt('Owner5Pass123!', gen_salt('bf')), now(), now(), now(), '{"full_name": "Harrison Ford", "role": "owner"}'),
  ('00000000-0000-0000-0001-000000000006', 'owner6@reamplatform.com', crypt('Owner6Pass123!', gen_salt('bf')), now(), now(), now(), '{"full_name": "Catherine Melbourne", "role": "owner"}'),
  ('00000000-0000-0000-0001-000000000007', 'owner7@reamplatform.com', crypt('Owner7Pass123!', gen_salt('bf')), now(), now(), now(), '{"full_name": "Sebastian Cross", "role": "owner"}'),
  ('00000000-0000-0000-0001-000000000008', 'owner8@reamplatform.com', crypt('Owner8Pass123!', gen_salt('bf')), now(), now(), now(), '{"full_name": "Isabella Moretti", "role": "owner"}'),
  ('00000000-0000-0000-0001-000000000009', 'owner9@reamplatform.com', crypt('Owner9Pass123!', gen_salt('bf')), now(), now(), now(), '{"full_name": "Theodore Ashworth", "role": "owner"}'),
  ('00000000-0000-0000-0001-000000000010', 'owner10@reamplatform.com', crypt('Owner10Pass123!', gen_salt('bf')), now(), now(), now(), '{"full_name": "Penelope Sinclair", "role": "owner"}');

-- Create Profiles for Professionals
INSERT INTO public.profiles (user_id, email, full_name, phone, address, city, country)
VALUES 
  ('00000000-0000-0000-0000-000000000001', 'pro1@reamplatform.com', 'Alexandra Chen', '+1-555-0101', '123 Professional Dr', 'New York', 'United States'),
  ('00000000-0000-0000-0000-000000000002', 'pro2@reamplatform.com', 'Marcus Rodriguez', '+1-555-0102', '456 Expert Ave', 'Los Angeles', 'United States'),
  ('00000000-0000-0000-0000-000000000003', 'pro3@reamplatform.com', 'Sarah Johnson', '+44-20-7946-0103', '789 Specialist St', 'London', 'United Kingdom'),
  ('00000000-0000-0000-0000-000000000004', 'pro4@reamplatform.com', 'David Kumar', '+91-22-1234-0104', '321 Consultant Rd', 'Mumbai', 'India'),
  ('00000000-0000-0000-0000-000000000005', 'pro5@reamplatform.com', 'Emma Thompson', '+61-2-9876-0105', '654 Analyst Blvd', 'Sydney', 'Australia');

-- Create Profiles for Property Owners
INSERT INTO public.profiles (user_id, email, full_name, phone, address, city, country)
VALUES 
  ('00000000-0000-0000-0001-000000000001', 'owner1@reamplatform.com', 'James Wellington', '+1-555-1001', '1000 Estate Lane', 'Manhattan', 'United States'),
  ('00000000-0000-0000-0001-000000000002', 'owner2@reamplatform.com', 'Victoria Sterling', '+1-555-1002', '2000 Luxury Ave', 'Beverly Hills', 'United States'),
  ('00000000-0000-0000-0001-000000000003', 'owner3@reamplatform.com', 'Roberto Castellano', '+34-91-123-1003', '3000 Villa Rosa', 'Madrid', 'Spain'),
  ('00000000-0000-0000-0001-000000000004', 'owner4@reamplatform.com', 'Amelia Blackwood', '+44-20-7946-1004', '4000 Royal Crescent', 'London', 'United Kingdom'),
  ('00000000-0000-0000-0001-000000000005', 'owner5@reamplatform.com', 'Harrison Ford', '+1-555-1005', '5000 Hollywood Hills', 'Los Angeles', 'United States'),
  ('00000000-0000-0000-0001-000000000006', 'owner6@reamplatform.com', 'Catherine Melbourne', '+61-3-9876-1006', '6000 Collins Street', 'Melbourne', 'Australia'),
  ('00000000-0000-0000-0001-000000000007', 'owner7@reamplatform.com', 'Sebastian Cross', '+41-22-123-1007', '7000 Lake Geneva', 'Geneva', 'Switzerland'),
  ('00000000-0000-0000-0001-000000000008', 'owner8@reamplatform.com', 'Isabella Moretti', '+39-06-123-1008', '8000 Via Veneto', 'Rome', 'Italy'),
  ('00000000-0000-0000-0001-000000000009', 'owner9@reamplatform.com', 'Theodore Ashworth', '+65-6123-1009', '9000 Orchard Road', 'Singapore', 'Singapore'),
  ('00000000-0000-0000-0001-000000000010', 'owner10@reamplatform.com', 'Penelope Sinclair', '+33-1-42-12-1010', '10000 Champs Elysees', 'Paris', 'France');

-- Set User Roles for Professionals
INSERT INTO public.user_roles (user_id, role)
VALUES 
  ('00000000-0000-0000-0000-000000000001', 'professional'),
  ('00000000-0000-0000-0000-000000000002', 'professional'),
  ('00000000-0000-0000-0000-000000000003', 'professional'),
  ('00000000-0000-0000-0000-000000000004', 'professional'),
  ('00000000-0000-0000-0000-000000000005', 'professional');

-- Set User Roles for Property Owners
INSERT INTO public.user_roles (user_id, role)
VALUES 
  ('00000000-0000-0000-0001-000000000001', 'owner'),
  ('00000000-0000-0000-0001-000000000002', 'owner'),
  ('00000000-0000-0000-0001-000000000003', 'owner'),
  ('00000000-0000-0000-0001-000000000004', 'owner'),
  ('00000000-0000-0000-0001-000000000005', 'owner'),
  ('00000000-0000-0000-0001-000000000006', 'owner'),
  ('00000000-0000-0000-0001-000000000007', 'owner'),
  ('00000000-0000-0000-0001-000000000008', 'owner'),
  ('00000000-0000-0000-0001-000000000009', 'owner'),
  ('00000000-0000-0000-0001-000000000010', 'owner');