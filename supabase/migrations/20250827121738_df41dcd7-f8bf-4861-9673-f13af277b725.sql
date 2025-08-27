-- Fix security warnings by setting search_path
CREATE OR REPLACE FUNCTION initialize_user_wallet(user_id_param uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- Create wallet if it doesn't exist
  INSERT INTO public.wallets (user_id, balance_usd, balance_rt, wallet_type)
  VALUES (user_id_param, 0, 0, 'user')
  ON CONFLICT (user_id) DO NOTHING;
END;
$$;

CREATE OR REPLACE FUNCTION credit_portfolio_bonus(user_id_param uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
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