-- Create 125 additional properties (unvalidated/listed)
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
BEGIN
    FOR i IN 1..125 LOOP
        -- Randomly select property attributes
        property_type := property_types[1 + (random() * (array_length(property_types, 1) - 1))::INT];
        city := cities[1 + (random() * (array_length(cities, 1) - 1))::INT];
        country := countries[1 + (random() * (array_length(countries, 1) - 1))::INT];
        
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
            CASE WHEN random() > 0.7 THEN 'listed' ELSE 'draft' END,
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

-- Create investor investments for 50% of tokenized properties
DO $$
DECLARE
    tokenized_properties UUID[] := ARRAY(SELECT id FROM properties WHERE status = 'tokenized');
    investor_ids UUID[] := ARRAY(SELECT user_id FROM user_roles WHERE role = 'investor' LIMIT 10);
    property_id UUID;
    investor_id UUID;
    tokens_to_buy NUMERIC;
    total_tokens NUMERIC;
    token_price NUMERIC;
    investment_amount NUMERIC;
    i INTEGER;
    j INTEGER;
BEGIN
    -- For each tokenized property, have 50% chance of investment by random investors
    FOREACH property_id IN ARRAY tokenized_properties LOOP
        IF random() > 0.5 THEN  -- 50% chance
            -- Get token details
            SELECT total_supply, price_per_token INTO total_tokens, token_price
            FROM property_tokens WHERE property_id = property_id;
            
            -- Random number of investors (1-5 per property)
            FOR i IN 1..(1 + (random() * 4)::INT) LOOP
                investor_id := investor_ids[1 + (random() * (array_length(investor_ids, 1) - 1))::INT];
                
                -- Random investment amount (5-30% of available tokens)
                tokens_to_buy := (total_tokens * 0.8 * (0.05 + random() * 0.25))::NUMERIC;
                investment_amount := tokens_to_buy * token_price;
                
                -- Create investment record
                INSERT INTO public.investments (
                    investor_id, property_id, 
                    token_id, tokens_purchased, 
                    price_per_token, total_amount
                ) 
                SELECT 
                    investor_id, property_id,
                    pt.id, tokens_to_buy,
                    token_price, investment_amount
                FROM property_tokens pt 
                WHERE pt.property_id = property_id;
                
                -- Update available supply
                UPDATE property_tokens 
                SET available_supply = available_supply - tokens_to_buy
                WHERE property_id = property_id;
                
                -- Create transaction record
                INSERT INTO public.transactions (
                    user_id, property_id, transaction_type,
                    amount, status, completed_at
                ) VALUES (
                    investor_id, property_id, 'investment',
                    investment_amount, 'completed', now()
                );
                
                -- Generate platform fees (2% transaction fee)
                INSERT INTO public.platform_fees (
                    fee_type, amount_usd, collected_at
                ) VALUES (
                    'transaction', investment_amount * 0.02, now()
                );
            END LOOP;
        END IF;
    END LOOP;
END $$;