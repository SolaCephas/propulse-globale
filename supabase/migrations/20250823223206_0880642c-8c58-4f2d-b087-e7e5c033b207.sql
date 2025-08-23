-- Create 125 additional properties (unvalidated/listed) with proper enum casting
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
        property_status := CASE WHEN random() > 0.7 THEN 'listed'::property_status ELSE 'draft'::property_status END;
        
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

-- Create 30 investment projects across all property types
INSERT INTO public.investment_projects (
    title, description, project_type, property_type, location,
    target_funding, rt_price_per_share, total_shares, available_shares,
    expected_roi, project_duration_months, prospectus_url
) VALUES
-- Development projects (10)
('Manhattan Luxury Towers', 'High-end residential development in prime Manhattan location with 200 units', 'development', 'apartment', 'New York, NY', 50000000, 100.00, 500000, 500000, 12.5, 36, '/prospectus/manhattan-towers.pdf'),
('Phoenix Commercial Plaza', 'Mixed-use commercial development with retail and office spaces', 'development', 'commercial', 'Phoenix, AZ', 35000000, 75.00, 466667, 466667, 15.2, 30, '/prospectus/phoenix-plaza.pdf'),
('Seattle Tech Campus', 'Modern office campus designed for technology companies', 'development', 'commercial', 'Seattle, WA', 75000000, 150.00, 500000, 500000, 14.8, 42, '/prospectus/seattle-tech.pdf'),
('Austin Family Homes', 'Sustainable single-family home development with 150 units', 'development', 'house', 'Austin, TX', 45000000, 90.00, 500000, 500000, 11.5, 24, '/prospectus/austin-homes.pdf'),
('Miami Beach Resort', 'Luxury beachfront residential and commercial development', 'development', 'apartment', 'Miami, FL', 120000000, 200.00, 600000, 600000, 16.0, 48, '/prospectus/miami-resort.pdf'),
('Denver Mountain View', 'Eco-friendly residential development with mountain views', 'development', 'house', 'Denver, CO', 30000000, 60.00, 500000, 500000, 10.8, 30, '/prospectus/denver-mountain.pdf'),
('Chicago Industrial Hub', 'Modern industrial and logistics facility development', 'development', 'commercial', 'Chicago, IL', 85000000, 170.00, 500000, 500000, 13.2, 36, '/prospectus/chicago-industrial.pdf'),
('Portland Green Homes', 'LEED-certified sustainable housing development', 'development', 'house', 'Portland, OR', 25000000, 50.00, 500000, 500000, 9.5, 28, '/prospectus/portland-green.pdf'),
('Las Vegas Entertainment', 'Mixed-use entertainment and residential complex', 'development', 'apartment', 'Las Vegas, NV', 95000000, 190.00, 500000, 500000, 17.5, 40, '/prospectus/vegas-entertainment.pdf'),
('Boston Innovation District', 'Technology and biotech focused commercial development', 'development', 'commercial', 'Boston, MA', 65000000, 130.00, 500000, 500000, 14.0, 38, '/prospectus/boston-innovation.pdf'),

-- eREIT projects (10)
('National Retail REIT', 'Diversified portfolio of retail properties across major US markets', 'ereit', 'commercial', 'National', 200000000, 25.00, 8000000, 8000000, 8.5, 120, '/prospectus/national-retail.pdf'),
('Sunbelt Apartment REIT', 'Class A apartment communities in high-growth Sunbelt markets', 'ereit', 'apartment', 'Sunbelt States', 150000000, 30.00, 5000000, 5000000, 9.2, 84, '/prospectus/sunbelt-apartments.pdf'),
('Industrial Logistics REIT', 'Modern warehouse and distribution facilities', 'ereit', 'commercial', 'Major Metros', 300000000, 40.00, 7500000, 7500000, 10.5, 96, '/prospectus/industrial-logistics.pdf'),
('Suburban Office REIT', 'Quality office buildings in suburban markets', 'ereit', 'commercial', 'Suburban Markets', 180000000, 35.00, 5142857, 5142857, 7.8, 108, '/prospectus/suburban-office.pdf'),
('Student Housing REIT', 'Purpose-built student accommodation near major universities', 'ereit', 'apartment', 'University Towns', 120000000, 24.00, 5000000, 5000000, 11.0, 72, '/prospectus/student-housing.pdf'),
('Senior Living REIT', 'Independent and assisted living communities', 'ereit', 'apartment', 'Nationwide', 250000000, 50.00, 5000000, 5000000, 9.8, 144, '/prospectus/senior-living.pdf'),
('Healthcare Real Estate REIT', 'Medical office buildings and healthcare facilities', 'ereit', 'commercial', 'Major Cities', 175000000, 35.00, 5000000, 5000000, 8.8, 120, '/prospectus/healthcare-reit.pdf'),
('Self Storage REIT', 'Climate-controlled self-storage facilities', 'ereit', 'commercial', 'Metro Areas', 100000000, 20.00, 5000000, 5000000, 12.2, 60, '/prospectus/self-storage.pdf'),
('Data Center REIT', 'Mission-critical data center facilities', 'ereit', 'commercial', 'Tech Hubs', 400000000, 80.00, 5000000, 5000000, 13.5, 180, '/prospectus/data-center.pdf'),
('Single Family Rental REIT', 'Build-to-rent single family home communities', 'ereit', 'house', 'Growth Markets', 225000000, 45.00, 5000000, 5000000, 10.2, 96, '/prospectus/sfr-reit.pdf'),

-- Joint Venture projects (10)
('California Wine Country Resort', 'Luxury resort and residential development in Napa Valley', 'joint_venture', 'apartment', 'Napa Valley, CA', 80000000, 160.00, 500000, 500000, 18.0, 60, '/prospectus/wine-country.pdf'),
('Texas Energy Campus', 'Corporate headquarters and research facility for energy company', 'joint_venture', 'commercial', 'Houston, TX', 90000000, 180.00, 500000, 500000, 16.5, 48, '/prospectus/texas-energy.pdf'),
('Florida Waterfront Homes', 'Exclusive waterfront residential community', 'joint_venture', 'house', 'Tampa Bay, FL', 60000000, 120.00, 500000, 500000, 14.2, 36, '/prospectus/florida-waterfront.pdf'),
('Mountain Resort Village', 'Four-season resort and vacation rental community', 'joint_venture', 'apartment', 'Aspen, CO', 150000000, 300.00, 500000, 500000, 20.0, 72, '/prospectus/mountain-resort.pdf'),
('Urban Mixed-Use Tower', 'Iconic mixed-use tower with retail, office, and residential', 'joint_venture', 'apartment', 'San Francisco, CA', 200000000, 400.00, 500000, 500000, 15.8, 60, '/prospectus/urban-tower.pdf'),
('Historic District Renovation', 'Adaptive reuse of historic buildings for modern use', 'joint_venture', 'commercial', 'Charleston, SC', 40000000, 80.00, 500000, 500000, 13.5, 42, '/prospectus/historic-district.pdf'),
('Coastal Resort Development', 'Beachfront resort and residential development', 'joint_venture', 'apartment', 'Outer Banks, NC', 70000000, 140.00, 500000, 500000, 16.8, 54, '/prospectus/coastal-resort.pdf'),
('Urban Logistics Center', 'Last-mile delivery and e-commerce fulfillment facility', 'joint_venture', 'commercial', 'Atlanta, GA', 55000000, 110.00, 500000, 500000, 14.5, 30, '/prospectus/urban-logistics.pdf'),
('Luxury Home Community', 'High-end single family home development', 'joint_venture', 'house', 'Scottsdale, AZ', 85000000, 170.00, 500000, 500000, 12.8, 48, '/prospectus/luxury-homes.pdf'),
('Innovation District Campus', 'Mixed-use development for tech and biotech companies', 'joint_venture', 'commercial', 'Research Triangle, NC', 110000000, 220.00, 500000, 500000, 15.2, 66, '/prospectus/innovation-campus.pdf');