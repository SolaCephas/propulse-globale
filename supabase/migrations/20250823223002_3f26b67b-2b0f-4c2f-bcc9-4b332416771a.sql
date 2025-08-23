-- Fix RLS policies for platform_fees table
CREATE POLICY "Admins can view platform fees" ON public.platform_fees
    FOR SELECT USING (has_role(auth.uid(), 'professional'::user_role));

CREATE POLICY "Platform can insert fees" ON public.platform_fees
    FOR INSERT WITH CHECK (true);

-- Now let's populate the database with comprehensive test data

-- Create 10 unique investor profiles with investment history
DO $$
DECLARE
    investor_emails TEXT[] := ARRAY[
        'investor1@example.com', 'investor2@example.com', 'investor3@example.com', 
        'investor4@example.com', 'investor5@example.com', 'investor6@example.com',
        'investor7@example.com', 'investor8@example.com', 'investor9@example.com', 
        'investor10@example.com'
    ];
    investor_names TEXT[] := ARRAY[
        'Alex Chen', 'Sarah Johnson', 'Michael Rodriguez', 'Emma Thompson', 'David Kim',
        'Lisa Anderson', 'James Wilson', 'Maria Garcia', 'Robert Brown', 'Jennifer Davis'
    ];
    investor_id UUID;
    i INTEGER;
BEGIN
    FOR i IN 1..10 LOOP
        -- Create investor user
        INSERT INTO auth.users (email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data)
        VALUES (
            investor_emails[i],
            crypt('Investor' || i, gen_salt('bf')),
            now(),
            now(),
            now(),
            jsonb_build_object('full_name', investor_names[i])
        ) RETURNING id INTO investor_id;

        -- Create investor profile
        INSERT INTO public.profiles (user_id, email, full_name)
        VALUES (investor_id, investor_emails[i], investor_names[i]);

        -- Assign investor role
        INSERT INTO public.user_roles (user_id, role)
        VALUES (investor_id, 'investor');

        -- Create wallet with substantial funds
        INSERT INTO public.wallets (user_id, wallet_type, balance_usd, balance_rt)
        VALUES (investor_id, 'user', 500000 + random() * 500000, 1000 + random() * 5000);
    END LOOP;
END $$;

-- Create REAM Admin user and wallet
DO $$
DECLARE
    admin_id UUID;
BEGIN
    -- Create admin user
    INSERT INTO auth.users (email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data)
    VALUES (
        'admin@ream.com',
        crypt('REAMAdmin2024', gen_salt('bf')),
        now(),
        now(),
        now(),
        jsonb_build_object('full_name', 'REAM Administrator')
    ) RETURNING id INTO admin_id;

    -- Create admin profile
    INSERT INTO public.profiles (user_id, email, full_name)
    VALUES (admin_id, 'admin@ream.com', 'REAM Administrator');

    -- Assign professional role (for admin access)
    INSERT INTO public.user_roles (user_id, role)
    VALUES (admin_id, 'professional');

    -- Create platform wallet with accumulated fees
    INSERT INTO public.wallets (user_id, wallet_type, balance_usd, balance_rt)
    VALUES (admin_id, 'admin', 2500000, 150000);
END $$;