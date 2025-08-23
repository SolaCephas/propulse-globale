-- Create 125 additional properties (unvalidated/listed) with correct enum values
DO $$
DECLARE
    owner_ids UUID[] := ARRAY(SELECT profiles.user_id FROM profiles JOIN user_roles ON profiles.user_id = user_roles.user_id WHERE user_roles.role = 'owner' LIMIT 10);
    property_types TEXT[] := ARRAY['house', 'apartment', 'commercial'];
    cities TEXT[] := ARRAY['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose'];
    countries TEXT[] := ARRAY['USA', 'Canada', 'UK', 'Australia', 'Germany'];
    i INTEGER;
    property_type TEXT;
    city TEXT;
    country TEXT;
    base_value NUMERIC;
    property_status property_status;
BEGIN
    FOR i IN 1..125 LOOP
        -- Randomly select property attributes
        property_type := property_types[1 + (random() * (array_length(property_types, 1) - 1))::INT];
        city := cities[1 + (random() * (array_length(cities, 1) - 1))::INT];
        country := countries[1 + (random() * (array_length(countries, 1) - 1))::INT];
        property_status := CASE WHEN random() > 0.7 THEN 'pending'::property_status ELSE 'draft'::property_status END;
        
        -- Calculate base value based on property type
        base_value := CASE 
            WHEN property_type = 'house' THEN 800000 + random() * 1200000
            WHEN property_type = 'apartment' THEN 400000 + random() * 800000
            ELSE 1500000 + random() * 3500000
        END;

        INSERT INTO public.properties (
            title, description, address, city, country, property_type,
            owner_id, estimated_value, status,
            total_area, built_area, bedrooms, bathrooms, year_built,
            latitude, longitude
        ) VALUES (
            CASE 
                WHEN property_type = 'house' THEN 'Modern Family Home ' || i
                WHEN property_type = 'apartment' THEN 'Luxury Apartment ' || i
                ELSE 'Commercial Complex ' || i
            END,
            CASE 
                WHEN property_type = 'house' THEN 'Beautiful family home with modern amenities and excellent location'
                WHEN property_type = 'apartment' THEN 'High-end apartment with premium finishes and city views'
                ELSE 'Prime commercial property with excellent rental potential'
            END,
            (100 + i) || ' Main Street',
            city,
            country,
            property_type,
            owner_ids[1 + (random() * (array_length(owner_ids, 1) - 1))::INT],
            base_value,
            property_status,
            CASE 
                WHEN property_type = 'house' THEN 2500 + random() * 2000
                WHEN property_type = 'apartment' THEN 1200 + random() * 800
                ELSE 5000 + random() * 10000
            END,
            CASE 
                WHEN property_type = 'house' THEN 2000 + random() * 1500
                WHEN property_type = 'apartment' THEN 1000 + random() * 600
                ELSE 4000 + random() * 8000
            END,
            CASE 
                WHEN property_type = 'commercial' THEN NULL
                ELSE 2 + (random() * 4)::INT
            END,
            CASE 
                WHEN property_type = 'commercial' THEN NULL
                ELSE 2 + (random() * 3)::INT
            END,
            2000 + (random() * 24)::INT,
            40.7128 + (random() * 10 - 5),
            -74.0060 + (random() * 10 - 5)
        );
    END LOOP;
END $$;

-- Calculate and update RT token metrics based on platform data
DO $$
DECLARE
    total_platform_value NUMERIC;
    total_investments NUMERIC;
    total_fees NUMERIC;
    rt_price NUMERIC;
    circulating_tokens NUMERIC;
BEGIN
    -- Calculate total platform value
    SELECT COALESCE(SUM(validated_value), 0) INTO total_platform_value
    FROM properties WHERE status = 'tokenized';
    
    -- Calculate total investment amount
    SELECT COALESCE(SUM(total_amount), 0) INTO total_investments
    FROM investments;
    
    -- Calculate total platform fees
    SELECT COALESCE(SUM(amount_usd), 0) INTO total_fees
    FROM platform_fees;
    
    -- Calculate RT token price based on platform performance
    -- Base price + (platform value / 10M) + (fees / 1M)
    rt_price := 1.00 + (total_platform_value / 10000000) + (total_fees / 1000000);
    
    -- Calculate circulating supply (tokens distributed through investments and fees)
    circulating_tokens := (total_investments / rt_price) + (total_fees / rt_price);
    
    -- Insert initial RT token metrics
    INSERT INTO public.rt_token_metrics (
        total_supply, circulating_supply, current_price_usd,
        market_cap_usd, total_platform_value, platform_revenue
    ) VALUES (
        1000000,
        circulating_tokens,
        rt_price,
        circulating_tokens * rt_price,
        total_platform_value,
        total_fees
    );
END $$;

-- Create wallets for existing users and populate with calculated balances
INSERT INTO public.wallets (user_id, wallet_type, balance_usd, balance_rt)
SELECT 
    p.user_id,
    'user',
    CASE 
        WHEN ur.role = 'owner' THEN 
            -- Owners get proceeds from investments in their properties
            COALESCE((
                SELECT SUM(i.total_amount * 0.95) -- 95% after platform fees
                FROM investments i 
                JOIN properties prop ON i.property_id = prop.id 
                WHERE prop.owner_id = p.user_id
            ), 50000)
        WHEN ur.role = 'professional' THEN 
            -- Professionals get validation fees
            COALESCE((
                SELECT COUNT(*) * 5000 -- $5000 per validation
                FROM professional_validations pv 
                WHERE pv.professional_id = p.user_id AND pv.status = 'approved'
            ), 25000)
        ELSE 100000 -- Base amount for investors
    END as balance_usd,
    CASE 
        WHEN ur.role = 'investor' THEN 
            -- Investors get RT tokens based on their investment performance
            COALESCE((
                SELECT SUM(i.total_amount) / 50 -- Convert investments to RT at ratio
                FROM investments i 
                WHERE i.investor_id = p.user_id
            ), 500)
        ELSE 100 -- Base RT for others
    END as balance_rt
FROM profiles p
JOIN user_roles ur ON p.user_id = ur.user_id
WHERE NOT EXISTS (SELECT 1 FROM wallets w WHERE w.user_id = p.user_id);