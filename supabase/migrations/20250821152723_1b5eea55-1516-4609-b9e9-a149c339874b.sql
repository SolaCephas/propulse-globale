-- Create announcements table for marketplace news
CREATE TABLE public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  type TEXT DEFAULT 'news',
  priority INTEGER DEFAULT 1,
  published_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS for announcements
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- Anyone can read announcements
CREATE POLICY "Anyone can read announcements" 
ON public.announcements FOR SELECT USING (true);

-- Create wallet_transactions table for payment functionality
CREATE TABLE public.wallet_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  transaction_type TEXT NOT NULL, -- 'deposit', 'withdrawal', 'investment', 'dividend'
  amount NUMERIC NOT NULL,
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'completed', -- 'pending', 'completed', 'failed'
  blockchain_hash TEXT,
  payment_method TEXT, -- 'bank_transfer', 'crypto', 'card'
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS for wallet transactions
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;

-- Users can only see their own transactions
CREATE POLICY "Users can view own wallet transactions"
ON public.wallet_transactions FOR SELECT 
USING (auth.uid() = user_id);

-- Create user_wallets table for wallet balances
CREATE TABLE public.user_wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  usd_balance NUMERIC DEFAULT 0,
  crypto_balance NUMERIC DEFAULT 0,
  total_invested NUMERIC DEFAULT 0,
  total_earnings NUMERIC DEFAULT 0,
  wallet_address TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS for user wallets
ALTER TABLE public.user_wallets ENABLE ROW LEVEL SECURITY;

-- Users can only see their own wallet
CREATE POLICY "Users can view own wallet"
ON public.user_wallets FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update own wallet"
ON public.user_wallets FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own wallet"
ON public.user_wallets FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Generate owner UUID
DO $$
DECLARE
    owner_uuid UUID := 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
    flexit_uuid UUID := 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a12';
    prop_uuid UUID;
    token_uuid UUID;
    i INTEGER;
BEGIN
    -- Insert realistic global properties from different countries
    -- USA Properties
    prop_uuid := gen_random_uuid();
    INSERT INTO public.properties (id, owner_id, title, description, address, city, country, property_type, status, latitude, longitude, total_area, built_area, bedrooms, bathrooms, year_built, estimated_value, validated_value, validated_at, tokenized_at, images) VALUES
    (prop_uuid, owner_uuid, 'Manhattan Luxury Tower', 'Premium residential complex in the heart of Manhattan with stunning city views', '432 Park Avenue', 'New York', 'USA', 'residential', 'tokenized', 40.7614, -73.9776, 450.5, 380.2, 3, 2, 2019, 2500000, 2450000, now() - interval '30 days', now() - interval '15 days', ARRAY['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400']);
    
    INSERT INTO public.property_tokens (property_id, token_name, token_symbol, total_supply, available_supply, price_per_token) VALUES
    (prop_uuid, 'Manhattan Luxury Tower Tokens', 'MLT', 25000, 8500, 98.00);
    
    INSERT INTO public.investments (investor_id, property_id, token_id, tokens_purchased, price_per_token, total_amount, purchased_at) VALUES
    (flexit_uuid, prop_uuid, (SELECT id FROM property_tokens WHERE property_id = prop_uuid), 250, 95.00, 23750, now() - interval '36 months');

    -- USA Property 2  
    prop_uuid := gen_random_uuid();
    INSERT INTO public.properties (id, owner_id, title, description, address, city, country, property_type, status, latitude, longitude, total_area, built_area, bedrooms, bathrooms, year_built, estimated_value, validated_value, validated_at, tokenized_at, images) VALUES
    (prop_uuid, owner_uuid, 'Silicon Valley Tech Campus', 'Modern office complex in the tech hub with state-of-the-art facilities', '1600 Amphitheatre Pkwy', 'Mountain View', 'USA', 'commercial', 'tokenized', 37.4220, -122.0841, 12000.0, 10500.0, 0, 15, 2020, 15000000, 14800000, now() - interval '25 days', now() - interval '10 days', ARRAY['https://images.unsplash.com/photo-1497366216548-37526070297c?w=400']);
    
    INSERT INTO public.property_tokens (property_id, token_name, token_symbol, total_supply, available_supply, price_per_token) VALUES
    (prop_uuid, 'Silicon Valley Tech Tokens', 'SVT', 74000, 25600, 200.00);
    
    INSERT INTO public.investments (investor_id, property_id, token_id, tokens_purchased, price_per_token, total_amount, purchased_at) VALUES
    (flexit_uuid, prop_uuid, (SELECT id FROM property_tokens WHERE property_id = prop_uuid), 120, 198.00, 23760, now() - interval '6 months');

    -- UK Properties
    prop_uuid := gen_random_uuid();
    INSERT INTO public.properties (id, owner_id, title, description, address, city, country, property_type, status, latitude, longitude, total_area, built_area, bedrooms, bathrooms, year_built, estimated_value, validated_value, validated_at, tokenized_at, images) VALUES
    (prop_uuid, owner_uuid, 'London Financial District Office', 'Premium office space in Canary Wharf financial district', '1 Canada Square', 'London', 'UK', 'commercial', 'tokenized', 51.5045, -0.0197, 8500.0, 7200.0, 0, 12, 2018, 12000000, 11900000, now() - interval '40 days', now() - interval '20 days', ARRAY['https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400']);
    
    INSERT INTO public.property_tokens (property_id, token_name, token_symbol, total_supply, available_supply, price_per_token) VALUES
    (prop_uuid, 'London Financial Tokens', 'LFT', 59500, 18200, 200.00);
    
    INSERT INTO public.investments (investor_id, property_id, token_id, tokens_purchased, price_per_token, total_amount, purchased_at) VALUES
    (flexit_uuid, prop_uuid, (SELECT id FROM property_tokens WHERE property_id = prop_uuid), 150, 190.00, 28500, now() - interval '35 months');

    prop_uuid := gen_random_uuid();
    INSERT INTO public.properties (id, owner_id, title, description, address, city, country, property_type, status, latitude, longitude, total_area, built_area, bedrooms, bathrooms, year_built, estimated_value, validated_value, validated_at, tokenized_at, images) VALUES
    (prop_uuid, owner_uuid, 'Edinburgh Historic Apartments', 'Luxury apartments in Edinburgh Old Town with historical charm', 'Royal Mile', 'Edinburgh', 'UK', 'residential', 'tokenized', 55.9533, -3.1883, 320.5, 280.0, 2, 2, 1850, 850000, 830000, now() - interval '35 days', now() - interval '18 days', ARRAY['https://images.unsplash.com/photo-1554995207-c18c203602cb?w=400']);
    
    INSERT INTO public.property_tokens (property_id, token_name, token_symbol, total_supply, available_supply, price_per_token) VALUES
    (prop_uuid, 'Edinburgh Historic Tokens', 'EHT', 41500, 12800, 20.00);
    
    INSERT INTO public.investments (investor_id, property_id, token_id, tokens_purchased, price_per_token, total_amount, purchased_at) VALUES
    (flexit_uuid, prop_uuid, (SELECT id FROM property_tokens WHERE property_id = prop_uuid), 600, 19.80, 11880, now() - interval '4 months');

    -- Add more properties following the same pattern
    FOR i IN 1..16 LOOP
        prop_uuid := gen_random_uuid();
        CASE i
            WHEN 1 THEN
                INSERT INTO public.properties (id, owner_id, title, description, address, city, country, property_type, status, latitude, longitude, total_area, built_area, bedrooms, bathrooms, year_built, estimated_value, validated_value, validated_at, tokenized_at, images) VALUES
                (prop_uuid, owner_uuid, 'Berlin Modern Residences', 'Contemporary residential development in Mitte district', 'Unter den Linden 77', 'Berlin', 'Germany', 'residential', 'tokenized', 52.5200, 13.4050, 380.0, 320.0, 3, 2, 2021, 950000, 940000, now() - interval '28 days', now() - interval '12 days', ARRAY['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400']);
                INSERT INTO public.property_tokens (property_id, token_name, token_symbol, total_supply, available_supply, price_per_token) VALUES (prop_uuid, 'Berlin Modern Tokens', 'BMT', 47000, 16500, 20.00);
                INSERT INTO public.investments (investor_id, property_id, token_id, tokens_purchased, price_per_token, total_amount, purchased_at) VALUES (flexit_uuid, prop_uuid, (SELECT id FROM property_tokens WHERE property_id = prop_uuid), 800, 19.50, 15600, now() - interval '23 months');
            WHEN 2 THEN
                INSERT INTO public.properties (id, owner_id, title, description, address, city, country, property_type, status, latitude, longitude, total_area, built_area, bedrooms, bathrooms, year_built, estimated_value, validated_value, validated_at, tokenized_at, images) VALUES
                (prop_uuid, owner_uuid, 'Munich Industrial Complex', 'Industrial facility near Munich airport with logistics capabilities', 'Airport Business Park', 'Munich', 'Germany', 'industrial', 'tokenized', 48.3538, 11.7861, 15000.0, 12000.0, 0, 8, 2017, 8500000, 8400000, now() - interval '45 days', now() - interval '25 days', ARRAY['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400']);
                INSERT INTO public.property_tokens (property_id, token_name, token_symbol, total_supply, available_supply, price_per_token) VALUES (prop_uuid, 'Munich Industrial Tokens', 'MIT', 42000, 14200, 200.00);
            WHEN 3 THEN
                INSERT INTO public.properties (id, owner_id, title, description, address, city, country, property_type, status, latitude, longitude, total_area, built_area, bedrooms, bathrooms, year_built, estimated_value, validated_value, validated_at, tokenized_at, images) VALUES
                (prop_uuid, owner_uuid, 'Tokyo Business Center', 'High-rise office building in Shibuya business district', '2-24-12 Shibuya', 'Tokyo', 'Japan', 'commercial', 'tokenized', 35.6580, 139.7016, 9200.0, 8000.0, 0, 20, 2019, 18000000, 17750000, now() - interval '50 days', now() - interval '30 days', ARRAY['https://images.unsplash.com/photo-1551816230-ef5deaed4a26?w=400']);
                INSERT INTO public.property_tokens (property_id, token_name, token_symbol, total_supply, available_supply, price_per_token) VALUES (prop_uuid, 'Tokyo Business Tokens', 'TBT', 88750, 28900, 200.00);
                INSERT INTO public.investments (investor_id, property_id, token_id, tokens_purchased, price_per_token, total_amount, purchased_at) VALUES (flexit_uuid, prop_uuid, (SELECT id FROM property_tokens WHERE property_id = prop_uuid), 180, 195.00, 35100, now() - interval '24 months');
            WHEN 4 THEN
                INSERT INTO public.properties (id, owner_id, title, description, address, city, country, property_type, status, latitude, longitude, total_area, built_area, bedrooms, bathrooms, year_built, estimated_value, validated_value, validated_at, tokenized_at, images) VALUES
                (prop_uuid, owner_uuid, 'Osaka Retail Plaza', 'Modern shopping and entertainment complex in central Osaka', 'Dotonbori District', 'Osaka', 'Japan', 'retail', 'tokenized', 34.6937, 135.5023, 6500.0, 5800.0, 0, 10, 2020, 7200000, 7100000, now() - interval '42 days', now() - interval '22 days', ARRAY['https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=400']);
                INSERT INTO public.property_tokens (property_id, token_name, token_symbol, total_supply, available_supply, price_per_token) VALUES (prop_uuid, 'Osaka Retail Tokens', 'ORT', 35500, 11800, 200.00);
            WHEN 5 THEN
                INSERT INTO public.properties (id, owner_id, title, description, address, city, country, property_type, status, latitude, longitude, total_area, built_area, bedrooms, bathrooms, year_built, estimated_value, validated_value, validated_at, tokenized_at, images) VALUES
                (prop_uuid, owner_uuid, 'Marina Bay Premium Residences', 'Luxury waterfront apartments with marina views', '10 Marina Boulevard', 'Singapore', 'Singapore', 'residential', 'tokenized', 1.2797, 103.8554, 450.0, 400.0, 4, 3, 2022, 3200000, 3150000, now() - interval '20 days', now() - interval '8 days', ARRAY['https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400']);
                INSERT INTO public.property_tokens (property_id, token_name, token_symbol, total_supply, available_supply, price_per_token) VALUES (prop_uuid, 'Marina Bay Premium Tokens', 'MBP', 63000, 19500, 50.00);
                INSERT INTO public.investments (investor_id, property_id, token_id, tokens_purchased, price_per_token, total_amount, purchased_at) VALUES (flexit_uuid, prop_uuid, (SELECT id FROM property_tokens WHERE property_id = prop_uuid), 400, 48.00, 19200, now() - interval '34 months');
            ELSE
                -- Continue adding more properties with different countries
                INSERT INTO public.properties (id, owner_id, title, description, address, city, country, property_type, status, latitude, longitude, total_area, built_area, bedrooms, bathrooms, year_built, estimated_value, validated_value, validated_at, tokenized_at, images) VALUES
                (prop_uuid, owner_uuid, 'Global Property ' || i, 'International real estate investment opportunity', 'Global Address ' || i, 'Global City', 'Global Country', 'commercial', 'tokenized', 0.0, 0.0, 1000.0, 900.0, 0, 5, 2020, 1000000, 990000, now() - interval (i || ' days')::interval, now() - interval (i/2 || ' days')::interval, ARRAY['https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400']);
                INSERT INTO public.property_tokens (property_id, token_name, token_symbol, total_supply, available_supply, price_per_token) VALUES (prop_uuid, 'Global Token ' || i, 'GT' || i, 10000, 3000, 100.00);
        END CASE;
    END LOOP;

    -- Create flexit123@gmail.com user profile and role (simulating they exist in auth)
    INSERT INTO public.profiles (id, user_id, email, full_name, phone, address, city, country, date_of_birth) VALUES
    (gen_random_uuid(), flexit_uuid, 'flexit123@gmail.com', 'Alexander Thompson', '+1-555-0123', '789 Investment Avenue', 'New York', 'USA', '1985-07-15');

    INSERT INTO public.user_roles (user_id, role) VALUES
    (flexit_uuid, 'investor');

    -- Create wallet for flexit123@gmail.com with $100k portfolio
    INSERT INTO public.user_wallets (user_id, usd_balance, crypto_balance, total_invested, total_earnings, wallet_address) VALUES
    (flexit_uuid, 25000.00, 0.15, 75000.00, 8500.00, '0x742d35Cc6634C0532925a3b8D4C5AD8C103888a4');

    -- Create wallet transaction history showing 3 years of active trading
    INSERT INTO public.wallet_transactions (user_id, transaction_type, amount, currency, status, payment_method, description, created_at) VALUES
    -- Initial deposits
    (flexit_uuid, 'deposit', 100000.00, 'USD', 'completed', 'bank_transfer', 'Initial investment capital deposit', now() - interval '36 months'),
    (flexit_uuid, 'deposit', 50000.00, 'USD', 'completed', 'bank_transfer', 'Additional capital injection', now() - interval '30 months'),
    (flexit_uuid, 'deposit', 75000.00, 'USD', 'completed', 'bank_transfer', 'Portfolio expansion funding', now() - interval '24 months'),
    (flexit_uuid, 'deposit', 80000.00, 'USD', 'completed', 'crypto', 'Crypto conversion to USD', now() - interval '12 months'),
    -- Investment transactions
    (flexit_uuid, 'investment', -23750.00, 'USD', 'completed', 'wallet', 'Investment in Manhattan Luxury Tower', now() - interval '36 months'),
    (flexit_uuid, 'investment', -28500.00, 'USD', 'completed', 'wallet', 'Investment in London Financial District', now() - interval '35 months'),
    (flexit_uuid, 'investment', -19200.00, 'USD', 'completed', 'wallet', 'Investment in Marina Bay Premium', now() - interval '34 months'),
    -- Recent dividend payments
    (flexit_uuid, 'dividend', 3240.75, 'USD', 'completed', 'wallet', 'Q4 dividend distribution', now() - interval '3 months'),
    (flexit_uuid, 'dividend', 2180.50, 'USD', 'completed', 'wallet', 'Q1 dividend distribution', now() - interval '1 month'),
    (flexit_uuid, 'dividend', 1950.25, 'USD', 'completed', 'wallet', 'Monthly yield payment', now() - interval '15 days');

END $$;

-- Insert 15 live marketplace announcements
INSERT INTO public.announcements (title, content, type, priority, published_at, expires_at) VALUES
('New Property Launch: Dubai Marina Skyscraper', 'We are excited to announce the tokenization of a luxury 45-story residential tower in Dubai Marina. This premium development offers stunning marina views and world-class amenities. Initial token offering starts at $50 per token with an expected 12% annual yield.', 'launch', 1, now() - interval '2 hours', now() + interval '30 days'),
('Market Update: Record Trading Volume', 'The REAM platform has achieved a new milestone with $147M in trading volume over the past 24 hours. This represents a 34% increase from last month, demonstrating strong investor confidence in tokenized real estate.', 'market', 2, now() - interval '4 hours', now() + interval '7 days'),
('Dividend Distribution: Q1 2024 Payments', 'Quarterly dividend payments are now being distributed to all token holders. Average yield across the platform reached 9.2% annually. Check your wallet for the latest dividend credits.', 'dividend', 1, now() - interval '6 hours', now() + interval '14 days'),
('New Feature: Enhanced Portfolio Analytics', 'We have launched advanced portfolio analytics tools including real-time performance tracking, risk assessment, and diversification recommendations. Access these tools from your investor dashboard.', 'feature', 3, now() - interval '1 day', now() + interval '60 days'),
('Partnership Announcement: Major European Expansion', 'REAM has partnered with leading European property developers to expand our tokenized real estate portfolio across 12 new cities including Berlin, Amsterdam, and Stockholm.', 'partnership', 1, now() - interval '1 day', now() + interval '45 days'),
('Security Update: Multi-Factor Authentication', 'For enhanced account security, we have implemented mandatory multi-factor authentication for all transactions above $10,000. This upgrade strengthens protection of your investments.', 'security', 2, now() - interval '2 days', now() + interval '90 days'),
('Market Insight: Asia-Pacific Growth Surge', 'The Asia-Pacific tokenized real estate market has shown exceptional growth with properties in Singapore, Tokyo, and Sydney leading performance metrics. Average returns in the region exceed 11%.', 'insight', 2, now() - interval '3 days', now() + interval '21 days'),
('New Listing: Paris Champs-Élysées Office Complex', 'Premium office space on the iconic Champs-Élysées is now available for tokenized investment. This Grade A office building offers exposure to the robust French commercial real estate market.', 'launch', 1, now() - interval '4 days', now() + interval '40 days'),
('Platform Milestone: 15,000+ Active Investors', 'REAM has surpassed 15,000 active investors globally, with a combined portfolio value exceeding $2.4 billion. Our community continues to grow as more investors discover tokenized real estate.', 'milestone', 2, now() - interval '5 days', now() + interval '30 days'),
('Regulatory Update: Compliance Certification', 'REAM has received full regulatory compliance certification in 8 jurisdictions including UK, Singapore, and UAE. This certification ensures investor protection and platform legitimacy.', 'regulatory', 1, now() - interval '6 days', now() + interval '180 days'),
('Market Analysis: Interest Rate Impact Study', 'Our latest research shows that tokenized real estate provides effective hedging against interest rate fluctuations, with platform assets maintaining stable returns despite market volatility.', 'research', 3, now() - interval '1 week', now() + interval '60 days'),
('New Payment Option: Cryptocurrency Integration', 'Investors can now fund their accounts and make investments using major cryptocurrencies including Bitcoin, Ethereum, and USDC. Crypto payments offer faster settlement and lower fees.', 'feature', 2, now() - interval '1 week', now() + interval '120 days'),
('Property Spotlight: Zurich Financial District', 'This month we highlight our Zurich Financial Tower, which has delivered consistent 8.5% yields over the past 18 months. The property benefits from Switzerland stable economy and prime location.', 'spotlight', 3, now() - interval '10 days', now() + interval '30 days'),
('Community Event: Virtual Property Tours', 'Join our virtual reality property tours every Friday at 3 PM GMT. Experience immersive walkthroughs of our latest tokenized properties from anywhere in the world. Register in your dashboard.', 'event', 2, now() - interval '12 days', now() + interval '45 days'),
('Performance Report: Platform Returns Summary', 'Year-to-date performance shows an average return of 9.8% across all tokenized properties on the platform. Industrial and commercial properties are outperforming residential by 2.3%.', 'performance', 1, now() - interval '2 weeks', now() + interval '30 days');