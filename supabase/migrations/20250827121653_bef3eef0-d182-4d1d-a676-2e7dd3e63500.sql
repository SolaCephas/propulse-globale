-- Create wallet initialization function
CREATE OR REPLACE FUNCTION initialize_user_wallet(user_id_param uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Create wallet if it doesn't exist
  INSERT INTO public.wallets (user_id, balance_usd, balance_rt, wallet_type)
  VALUES (user_id_param, 0, 0, 'user')
  ON CONFLICT (user_id) DO NOTHING;
END;
$$;

-- Create function to credit portfolio bonus
CREATE OR REPLACE FUNCTION credit_portfolio_bonus(user_id_param uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  total_portfolio_value numeric := 0;
  bonus_amount numeric := 0;
BEGIN
  -- Calculate total portfolio value from investments and project investments
  SELECT COALESCE(
    (SELECT SUM(total_amount) FROM investments WHERE investor_id = user_id_param), 0
  ) + COALESCE(
    (SELECT SUM(rt_amount) FROM project_investments WHERE investor_id = user_id_param), 0
  ) INTO total_portfolio_value;
  
  -- Calculate 20% bonus
  bonus_amount := total_portfolio_value * 0.20;
  
  -- Credit the bonus to user's USD balance
  UPDATE public.wallets 
  SET balance_usd = balance_usd + bonus_amount,
      updated_at = now()
  WHERE user_id = user_id_param;
  
  -- If no wallet exists, create one with the bonus
  IF NOT FOUND THEN
    INSERT INTO public.wallets (user_id, balance_usd, balance_rt, wallet_type)
    VALUES (user_id_param, bonus_amount, 0, 'user');
  END IF;
END;
$$;

-- Update the user creation trigger to also create wallet
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name)
  VALUES (
    NEW.id, 
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name')
  );
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'investor');
  
  -- Initialize wallet for new user
  INSERT INTO public.wallets (user_id, balance_usd, balance_rt, wallet_type)
  VALUES (NEW.id, 1000, 100, 'user'); -- Give initial demo funds
  
  RETURN NEW;
END;
$$;

-- Add missing wallet constraint
ALTER TABLE public.wallets ADD CONSTRAINT wallets_user_id_unique UNIQUE (user_id);

-- Add RLS policy for admins to manage wallets
CREATE POLICY "Admins can manage all wallets" 
ON public.wallets 
FOR ALL 
USING (is_admin())
WITH CHECK (is_admin());

-- Allow users to create their own wallet (for existing users)
CREATE POLICY "Users can create their own wallet" 
ON public.wallets 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);