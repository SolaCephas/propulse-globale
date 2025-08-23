-- Create wallets system
CREATE TABLE public.wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    wallet_type TEXT NOT NULL DEFAULT 'user', -- 'user', 'admin', 'platform'
    balance_usd NUMERIC(15,2) DEFAULT 0,
    balance_rt NUMERIC(15,2) DEFAULT 0, -- RT tokens
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create RT token system
CREATE TABLE public.rt_token_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    total_supply NUMERIC(15,2) DEFAULT 1000000, -- 1M RT tokens initially
    circulating_supply NUMERIC(15,2) DEFAULT 0,
    current_price_usd NUMERIC(10,4) DEFAULT 1.00, -- Starting at $1
    market_cap_usd NUMERIC(15,2) DEFAULT 0,
    total_platform_value NUMERIC(15,2) DEFAULT 0,
    platform_revenue NUMERIC(15,2) DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create investment projects table
CREATE TABLE public.investment_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    project_type TEXT NOT NULL, -- 'development', 'ereit', 'joint_venture'
    property_type TEXT NOT NULL, -- 'house', 'apartment', 'commercial'
    location TEXT NOT NULL,
    target_funding NUMERIC(15,2) NOT NULL,
    current_funding NUMERIC(15,2) DEFAULT 0,
    rt_price_per_share NUMERIC(10,4) NOT NULL,
    total_shares NUMERIC(12,0) NOT NULL,
    available_shares NUMERIC(12,0) NOT NULL,
    expected_roi NUMERIC(5,2), -- Annual ROI percentage
    project_duration_months INTEGER,
    status TEXT DEFAULT 'open', -- 'open', 'funded', 'active', 'completed'
    prospectus_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create project investments table
CREATE TABLE public.project_investments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    investor_id UUID NOT NULL,
    project_id UUID REFERENCES public.investment_projects(id) ON DELETE CASCADE,
    shares_purchased NUMERIC(12,0) NOT NULL,
    rt_amount NUMERIC(15,2) NOT NULL,
    purchase_price_per_share NUMERIC(10,4) NOT NULL,
    purchased_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create RT token trading table
CREATE TABLE public.rt_trades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    buyer_id UUID,
    seller_id UUID,
    trade_type TEXT NOT NULL, -- 'buy', 'sell', 'platform_mint'
    rt_amount NUMERIC(15,2) NOT NULL,
    price_per_rt NUMERIC(10,4) NOT NULL,
    total_usd NUMERIC(15,2) NOT NULL,
    platform_fee NUMERIC(15,2) DEFAULT 0,
    executed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create platform fees table
CREATE TABLE public.platform_fees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fee_type TEXT NOT NULL, -- 'transaction', 'management', 'trading', 'validation'
    amount_usd NUMERIC(15,2) NOT NULL,
    source_transaction_id UUID,
    collected_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rt_token_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investment_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_investments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rt_trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_fees ENABLE ROW LEVEL SECURITY;

-- RLS Policies for wallets
CREATE POLICY "Users can view their own wallet" ON public.wallets
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own wallet" ON public.wallets
    FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for investment projects
CREATE POLICY "Everyone can view investment projects" ON public.investment_projects
    FOR SELECT USING (true);

-- RLS Policies for project investments
CREATE POLICY "Users can view their own project investments" ON public.project_investments
    FOR SELECT USING (auth.uid() = investor_id);

CREATE POLICY "Users can create project investments" ON public.project_investments
    FOR INSERT WITH CHECK (auth.uid() = investor_id);

-- RLS Policies for RT trades
CREATE POLICY "Users can view their own trades" ON public.rt_trades
    FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "Users can create trades" ON public.rt_trades
    FOR INSERT WITH CHECK (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- RLS Policies for RT token metrics (public read)
CREATE POLICY "Everyone can view RT metrics" ON public.rt_token_metrics
    FOR SELECT USING (true);

-- Triggers for updated_at
CREATE TRIGGER update_wallets_updated_at
    BEFORE UPDATE ON public.wallets
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_rt_token_metrics_updated_at
    BEFORE UPDATE ON public.rt_token_metrics
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_investment_projects_updated_at
    BEFORE UPDATE ON public.investment_projects
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();