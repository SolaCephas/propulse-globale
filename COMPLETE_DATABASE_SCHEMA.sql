-- ============================================
-- REAM PLATFORM - COMPLETE DATABASE SCHEMA
-- ============================================
-- Generated: 2025-10-03
-- Project: Real Estate Asset Management Platform
-- Database: PostgreSQL (Supabase)
-- ============================================

-- ============================================
-- ENUMS (Custom Types)
-- ============================================

CREATE TYPE public.user_role AS ENUM ('owner', 'investor', 'professional', 'admin');
CREATE TYPE public.document_type AS ENUM ('passport', 'driver_license', 'proof_of_address', 'property_deed', 'survey_report', 'inspection_report', 'appraisal_report', 'legal_documents', 'insurance_documents', 'tax_documents', 'permit_documents', 'environmental_report', 'other');
CREATE TYPE public.verification_status AS ENUM ('pending', 'verified', 'rejected');
CREATE TYPE public.property_type AS ENUM ('residential', 'commercial', 'industrial', 'land');
CREATE TYPE public.property_status AS ENUM ('draft', 'pending_validation', 'verified', 'rejected', 'tokenized', 'pending', 'under_validation', 'listed');
CREATE TYPE public.transaction_type AS ENUM ('token_purchase', 'token_sale', 'withdrawal', 'deposit');
CREATE TYPE public.transaction_status AS ENUM ('pending', 'completed', 'failed');
CREATE TYPE public.validation_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE public.ream_intent_source AS ENUM ('owner', 'professional');
CREATE TYPE public.ream_validation_status AS ENUM ('pending', 'ok', 'no', 'revisions_required', 'validated', 'approved');
CREATE TYPE public.ream_professional_role AS ENUM ('lawyer', 'architect', 'valuer', 'estate_firm', 'other');
CREATE TYPE public.ream_offer_status AS ENUM ('pending', 'accepted', 'rejected', 'expired');
CREATE TYPE public.ream_contract_status AS ENUM ('draft', 'executed', 'cancelled');
CREATE TYPE public.ream_token_status AS ENUM ('minted', 'burned', 'suspended');

-- ============================================
-- CORE USER TABLES
-- ============================================

-- User Profiles Table
CREATE TABLE public.profiles (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL UNIQUE,
    email TEXT NOT NULL CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    full_name TEXT CHECK (length(full_name) BETWEEN 2 AND 100),
    phone TEXT CHECK (phone ~ '^\+?[1-9]\d{1,14}$'),
    country TEXT,
    city TEXT,
    address TEXT,
    date_of_birth DATE CHECK (date_of_birth < CURRENT_DATE),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- User Roles Table
CREATE TABLE public.user_roles (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    role user_role NOT NULL DEFAULT 'investor',
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(user_id, role)
);

-- Verification Documents Table
CREATE TABLE public.verification_documents (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    document_type document_type NOT NULL,
    document_url TEXT NOT NULL CHECK (document_url ~* '^https?://'),
    status verification_status NOT NULL DEFAULT 'pending',
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    verified_at TIMESTAMPTZ,
    verified_by UUID,
    notes TEXT CHECK (length(notes) <= 1000)
);

-- ============================================
-- PROPERTY TABLES
-- ============================================

-- Properties Table
CREATE TABLE public.properties (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    owner_id UUID NOT NULL,
    professional_id UUID,
    title TEXT NOT NULL CHECK (length(title) BETWEEN 5 AND 255),
    description TEXT CHECK (length(description) <= 5000),
    property_type TEXT NOT NULL,
    status property_status NOT NULL DEFAULT 'draft',
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    country TEXT NOT NULL,
    latitude NUMERIC(10, 6) CHECK (latitude BETWEEN -90 AND 90),
    longitude NUMERIC(10, 6) CHECK (longitude BETWEEN -180 AND 180),
    total_area NUMERIC(12, 2) CHECK (total_area > 0),
    built_area NUMERIC(12, 2) CHECK (built_area > 0),
    bedrooms INTEGER CHECK (bedrooms BETWEEN 0 AND 100),
    bathrooms NUMERIC(3, 1) CHECK (bathrooms BETWEEN 0 AND 50),
    year_built INTEGER CHECK (year_built BETWEEN 1800 AND EXTRACT(YEAR FROM CURRENT_DATE)),
    estimated_value NUMERIC(15, 2) CHECK (estimated_value >= 0),
    validated_value NUMERIC(15, 2) CHECK (validated_value >= 0),
    images TEXT[],
    documents TEXT[],
    geo JSONB,
    title_number TEXT,
    legal_description TEXT,
    external_listing_url TEXT,
    external_listing_platform TEXT,
    completion_percentage INTEGER DEFAULT 0,
    pre_tokenization_interest_count INTEGER DEFAULT 0,
    listed_since TIMESTAMPTZ DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    validated_at TIMESTAMPTZ,
    tokenized_at TIMESTAMPTZ,
    CONSTRAINT chk_professional_not_owner CHECK (owner_id IS DISTINCT FROM professional_id)
);

-- Property Interest Table
CREATE TABLE public.property_interest (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    property_id UUID NOT NULL,
    user_id UUID NOT NULL,
    interest_type TEXT NOT NULL,
    message TEXT,
    pre_bid_amount NUMERIC(15, 2),
    anonymous BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(property_id, user_id, interest_type)
);

-- Professional Validations Table
CREATE TABLE public.professional_validations (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    property_id UUID NOT NULL,
    professional_id UUID NOT NULL,
    validation_report TEXT NOT NULL CHECK (length(validation_report) > 0),
    estimated_value NUMERIC(15, 2) NOT NULL CHECK (estimated_value >= 0),
    validation_documents TEXT[],
    status validation_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ
);

-- Property Tokens Table
CREATE TABLE public.property_tokens (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    property_id UUID NOT NULL,
    token_symbol TEXT NOT NULL CHECK (length(token_symbol) BETWEEN 3 AND 10),
    token_name TEXT NOT NULL CHECK (length(token_name) BETWEEN 5 AND 100),
    total_supply NUMERIC(20, 2) NOT NULL CHECK (total_supply > 0),
    available_supply NUMERIC(20, 2) NOT NULL CHECK (available_supply >= 0),
    price_per_token NUMERIC(20, 2) NOT NULL CHECK (price_per_token > 0),
    blockchain_address TEXT,
    contract_address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Properties Public View (Security Invoker)
CREATE OR REPLACE VIEW public.properties_public
WITH (security_invoker = true)
AS
SELECT 
    id,
    title,
    description,
    property_type,
    address,
    city,
    country,
    latitude,
    longitude,
    total_area,
    built_area,
    bedrooms,
    bathrooms,
    year_built,
    estimated_value,
    validated_value,
    images,
    status,
    created_at,
    listed_since,
    pre_tokenization_interest_count,
    completion_percentage
FROM properties
WHERE status IN ('verified', 'tokenized', 'listed');

GRANT SELECT ON public.properties_public TO authenticated, anon;

-- ============================================
-- INVESTMENT TABLES
-- ============================================

-- Investments Table
CREATE TABLE public.investments (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    investor_id UUID NOT NULL,
    property_id UUID NOT NULL,
    token_id UUID NOT NULL,
    tokens_purchased NUMERIC(20, 2) NOT NULL CHECK (tokens_purchased > 0),
    price_per_token NUMERIC(20, 2) NOT NULL CHECK (price_per_token > 0),
    total_amount NUMERIC(20, 2) NOT NULL CHECK (total_amount > 0),
    transaction_hash TEXT,
    purchased_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Investment Projects Table
CREATE TABLE public.investment_projects (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    project_type TEXT NOT NULL,
    property_type TEXT NOT NULL,
    location TEXT NOT NULL,
    target_funding NUMERIC(15, 2) NOT NULL,
    current_funding NUMERIC(15, 2) DEFAULT 0,
    total_shares NUMERIC(20, 2) NOT NULL,
    available_shares NUMERIC(20, 2) NOT NULL,
    rt_price_per_share NUMERIC(20, 2) NOT NULL,
    status TEXT DEFAULT 'open',
    prospectus_url TEXT,
    project_duration_months INTEGER,
    expected_roi NUMERIC(5, 2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Project Investments Table
CREATE TABLE public.project_investments (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    investor_id UUID NOT NULL,
    project_id UUID,
    shares_purchased NUMERIC(20, 2) NOT NULL,
    rt_amount NUMERIC(20, 2) NOT NULL,
    purchase_price_per_share NUMERIC(20, 2) NOT NULL,
    purchased_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- TRANSACTION TABLES
-- ============================================

-- Transactions Table
CREATE TABLE public.transactions (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    property_id UUID,
    transaction_type transaction_type NOT NULL,
    amount NUMERIC(20, 2) NOT NULL CHECK (amount > 0),
    currency TEXT NOT NULL DEFAULT 'USD' CHECK (length(currency) = 3),
    transaction_hash TEXT,
    status transaction_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ
);

-- Wallets Table
CREATE TABLE public.wallets (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID UNIQUE,
    balance_usd NUMERIC(20, 2) DEFAULT 0,
    balance_rt NUMERIC(20, 2) DEFAULT 0,
    wallet_type TEXT NOT NULL DEFAULT 'user',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RT Token Trades Table
CREATE TABLE public.rt_trades (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    buyer_id UUID,
    seller_id UUID,
    rt_amount NUMERIC(20, 2) NOT NULL,
    price_per_rt NUMERIC(20, 2) NOT NULL,
    total_usd NUMERIC(20, 2) NOT NULL,
    platform_fee NUMERIC(20, 2) DEFAULT 0,
    trade_type TEXT NOT NULL,
    executed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RT Token Metrics Table
CREATE TABLE public.rt_token_metrics (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    total_supply NUMERIC(20, 2) DEFAULT 1000000,
    circulating_supply NUMERIC(20, 2) DEFAULT 0,
    current_price_usd NUMERIC(10, 4) DEFAULT 1.00,
    market_cap_usd NUMERIC(20, 2) DEFAULT 0,
    total_platform_value NUMERIC(20, 2) DEFAULT 0,
    platform_revenue NUMERIC(20, 2) DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Platform Fees Table
CREATE TABLE public.platform_fees (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    fee_type TEXT NOT NULL,
    amount_usd NUMERIC(20, 2) NOT NULL,
    source_transaction_id UUID,
    collected_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- REAM TOKENIZATION WORKFLOW TABLES
-- ============================================

-- REAM Intents Table
CREATE TABLE public.ream_intents (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    property_id UUID NOT NULL,
    initiator_id UUID NOT NULL,
    initiator_professional_id UUID,
    source ream_intent_source NOT NULL,
    summary TEXT,
    status ream_validation_status DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- REAM Validations Table
CREATE TABLE public.ream_validations (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    intent_id UUID NOT NULL,
    performed_by UUID,
    role ream_professional_role,
    validation_report TEXT,
    deficiencies TEXT,
    indemnity_document_uri TEXT,
    status ream_validation_status DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- REAM Panels Table
CREATE TABLE public.ream_panels (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    intent_id UUID NOT NULL,
    status ream_validation_status DEFAULT 'pending',
    consolidated_report JSONB,
    marketability_score INTEGER,
    encumbrance_check BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- REAM Panel Reviews Table
CREATE TABLE public.ream_panel_reviews (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    panel_id UUID NOT NULL,
    reviewer_professional_id UUID,
    role ream_professional_role,
    review_report JSONB,
    status ream_validation_status DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- REAM Lodgements Table
CREATE TABLE public.ream_lodgements (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    intent_id UUID NOT NULL,
    lodged_by UUID,
    uploaded_documents JSONB,
    lodgement_receipt_uri TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- REAM Offers Table
CREATE TABLE public.ream_offers (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    intent_id UUID NOT NULL,
    generated_by UUID,
    offer_amount NUMERIC(20, 2),
    offer_currency VARCHAR(3) DEFAULT 'USD',
    terms JSONB,
    status ream_offer_status DEFAULT 'pending',
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- REAM Contracts Table
CREATE TABLE public.ream_contracts (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    offer_id UUID NOT NULL,
    terms JSONB,
    status ream_contract_status DEFAULT 'draft',
    contract_hash TEXT,
    contract_address TEXT,
    executed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- REAM Tokens Table
CREATE TABLE public.ream_tokens (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    property_id UUID NOT NULL,
    owner_id UUID NOT NULL,
    contract_id UUID,
    token_identifier TEXT,
    token_metadata JSONB,
    status ream_token_status DEFAULT 'minted',
    minted_at TIMESTAMPTZ DEFAULT now()
);

-- REAM Custody Table
CREATE TABLE public.ream_custody (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    token_id UUID NOT NULL,
    held_by TEXT DEFAULT 'REAM',
    custody_metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- REAM TxVK (Transaction Verification Key) Table
CREATE TABLE public.ream_txvk (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    txvk TEXT NOT NULL,
    subject_type TEXT NOT NULL,
    subject_id UUID,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- REAM Audit Logs Table
CREATE TABLE public.ream_audit_logs (
    id BIGSERIAL PRIMARY KEY,
    entity TEXT,
    entity_id UUID,
    action TEXT,
    performed_by UUID,
    details JSONB,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- DOCUMENT & FILE MANAGEMENT TABLES
-- ============================================

-- Document Uploads Table
CREATE TABLE public.document_uploads (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    property_id UUID,
    intent_id UUID,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    document_type TEXT NOT NULL,
    status TEXT DEFAULT 'uploaded',
    rejection_reason TEXT,
    verified_by UUID,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- COMMUNICATION TABLES
-- ============================================

-- Email Queue Table
CREATE TABLE public.email_queue (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    recipient_email TEXT NOT NULL,
    recipient_user_id UUID,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    template_name TEXT,
    template_data JSONB DEFAULT '{}',
    status TEXT DEFAULT 'pending',
    error_message TEXT,
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- SECURITY & AUDIT TABLES
-- ============================================

-- Security Audit Log Table
CREATE TABLE public.security_audit_log (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID,
    action TEXT NOT NULL,
    table_name TEXT,
    record_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- INDEXES
-- ============================================

-- Profile Indexes
CREATE INDEX idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX idx_profiles_email ON public.profiles(email);

-- User Roles Indexes
CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX idx_user_roles_role ON public.user_roles(role);

-- Properties Indexes
CREATE INDEX idx_properties_owner_id ON public.properties(owner_id);
CREATE INDEX idx_properties_status ON public.properties(status);
CREATE INDEX idx_properties_city ON public.properties(city);
CREATE INDEX idx_properties_property_type ON public.properties(property_type);

-- Property Interest Indexes
CREATE INDEX idx_property_interest_property_id ON public.property_interest(property_id);
CREATE INDEX idx_property_interest_user_id ON public.property_interest(user_id);

-- Professional Validations Indexes
CREATE INDEX idx_professional_validations_property_id ON public.professional_validations(property_id);
CREATE INDEX idx_professional_validations_professional_id ON public.professional_validations(professional_id);

-- Property Tokens Indexes
CREATE INDEX idx_property_tokens_property_id ON public.property_tokens(property_id);

-- Investments Indexes
CREATE INDEX idx_investments_investor_id ON public.investments(investor_id);
CREATE INDEX idx_investments_property_id ON public.investments(property_id);

-- Transactions Indexes
CREATE INDEX idx_transactions_user_id ON public.transactions(user_id);
CREATE INDEX idx_transactions_status ON public.transactions(status);

-- Wallets Indexes
CREATE INDEX idx_wallets_user_id ON public.wallets(user_id);

-- Document Uploads Indexes
CREATE INDEX idx_document_uploads_user ON public.document_uploads(user_id);
CREATE INDEX idx_document_uploads_property ON public.document_uploads(property_id);
CREATE INDEX idx_document_uploads_status ON public.document_uploads(status);

-- Email Queue Indexes
CREATE INDEX idx_email_queue_status ON public.email_queue(status) WHERE status = 'pending';

-- REAM Intents Indexes
CREATE INDEX idx_ream_intents_property ON public.ream_intents(property_id);
CREATE INDEX idx_ream_intents_initiator ON public.ream_intents(initiator_id);

-- REAM Validations Indexes
CREATE INDEX idx_ream_validations_intent ON public.ream_validations(intent_id);

-- REAM Panels Indexes
CREATE INDEX idx_ream_panels_intent ON public.ream_panels(intent_id);

-- REAM Offers Indexes
CREATE INDEX idx_ream_offers_intent ON public.ream_offers(intent_id);

-- REAM Audit Logs Indexes
CREATE INDEX idx_ream_audit_entity ON public.ream_audit_logs(entity, entity_id);

-- ============================================
-- DATABASE FUNCTIONS
-- ============================================

-- Check if user has a specific role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role user_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Get current user's role
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS user_role
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT role FROM public.user_roles WHERE user_id = auth.uid() LIMIT 1
$$;

-- Check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_roles.user_id = $1 AND role = 'admin'
  )
$$;

-- Grant admin access to a user by email
CREATE OR REPLACE FUNCTION public.grant_admin_access(target_email TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    target_user_id UUID;
BEGIN
    SELECT user_id INTO target_user_id 
    FROM public.profiles 
    WHERE email = target_email;
    
    IF target_user_id IS NOT NULL THEN
        INSERT INTO public.user_roles (user_id, role) 
        VALUES (target_user_id, 'admin')
        ON CONFLICT (user_id, role) DO NOTHING;
        RETURN target_user_id;
    END IF;
    
    RETURN NULL;
END;
$$;

-- Queue an email for sending
CREATE OR REPLACE FUNCTION public.queue_email(
    p_recipient_email TEXT,
    p_recipient_user_id UUID,
    p_subject TEXT,
    p_body TEXT,
    p_template_name TEXT DEFAULT NULL,
    p_template_data JSONB DEFAULT '{}'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_email_id UUID;
BEGIN
  INSERT INTO public.email_queue (
    recipient_email,
    recipient_user_id,
    subject,
    body,
    template_name,
    template_data
  ) VALUES (
    p_recipient_email,
    p_recipient_user_id,
    p_subject,
    p_body,
    p_template_name,
    p_template_data
  ) RETURNING id INTO v_email_id;
  
  RETURN v_email_id;
END;
$$;

-- Generate REAM TxVK (Transaction Verification Key)
CREATE OR REPLACE FUNCTION public.ream_generate_txvk(
    subject_type TEXT,
    subject_id UUID,
    metadata JSONB DEFAULT '{}'
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  txvk_sequence BIGINT;
  date_str TEXT;
  hash_part TEXT;
  final_txvk TEXT;
BEGIN
  SELECT COALESCE(MAX(id), 0) + 1 INTO txvk_sequence FROM ream_txvk;
  date_str := to_char(now(), 'YYYYMMDD');
  hash_part := encode(digest(subject_id::text, 'sha256'), 'hex');
  hash_part := substring(hash_part, 1, 8);
  final_txvk := 'REAM-TX-' || upper(subject_type) || '-' || date_str || '-' || hash_part;
  
  INSERT INTO ream_txvk (txvk, subject_type, subject_id, metadata)
  VALUES (final_txvk, subject_type, subject_id, metadata);
  
  RETURN final_txvk;
END;
$$;

-- Log REAM audit event
CREATE OR REPLACE FUNCTION public.ream_audit_log(
    p_entity TEXT,
    p_entity_id UUID,
    p_action TEXT,
    p_performed_by UUID,
    p_details JSONB DEFAULT '{}'
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  INSERT INTO ream_audit_logs (entity, entity_id, action, performed_by, details)
  VALUES (p_entity, p_entity_id, p_action, p_performed_by, p_details);
END;
$$;

-- Log security events
CREATE OR REPLACE FUNCTION public.log_security_event(
    p_action TEXT,
    p_table_name TEXT DEFAULT NULL,
    p_record_id UUID DEFAULT NULL,
    p_old_values JSONB DEFAULT NULL,
    p_new_values JSONB DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  INSERT INTO public.security_audit_log (
    user_id,
    action,
    table_name,
    record_id,
    old_values,
    new_values
  ) VALUES (
    auth.uid(),
    p_action,
    p_table_name,
    p_record_id,
    p_old_values,
    p_new_values
  );
END;
$$;

-- Initialize user wallet
CREATE OR REPLACE FUNCTION public.initialize_user_wallet(user_id_param UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  INSERT INTO public.wallets (user_id, balance_usd, balance_rt, wallet_type)
  VALUES (user_id_param, 0, 0, 'user')
  ON CONFLICT (user_id) DO NOTHING;
END;
$$;

-- Credit portfolio bonus to user
CREATE OR REPLACE FUNCTION public.credit_portfolio_bonus(user_id_param UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  total_portfolio_value NUMERIC := 0;
  bonus_amount NUMERIC := 0;
BEGIN
  SELECT COALESCE(
    (SELECT SUM(total_amount) FROM investments WHERE investor_id = user_id_param), 0
  ) + COALESCE(
    (SELECT SUM(rt_amount) FROM project_investments WHERE investor_id = user_id_param), 0
  ) INTO total_portfolio_value;
  
  bonus_amount := total_portfolio_value * 0.20;
  
  UPDATE public.wallets 
  SET balance_usd = balance_usd + bonus_amount,
      updated_at = now()
  WHERE user_id = user_id_param;
  
  IF NOT FOUND THEN
    INSERT INTO public.wallets (user_id, balance_usd, balance_rt, wallet_type)
    VALUES (user_id_param, bonus_amount, 0, 'user');
  END IF;
END;
$$;

-- Update property interest count
CREATE OR REPLACE FUNCTION public.update_property_interest_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE properties 
    SET pre_tokenization_interest_count = (
      SELECT COUNT(*) FROM property_interest 
      WHERE property_id = NEW.property_id
    )
    WHERE id = NEW.property_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE properties 
    SET pre_tokenization_interest_count = (
      SELECT COUNT(*) FROM property_interest 
      WHERE property_id = OLD.property_id
    )
    WHERE id = OLD.property_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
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
  
  INSERT INTO public.wallets (user_id, balance_usd, balance_rt, wallet_type)
  VALUES (NEW.id, 1000, 100, 'user');
  
  RETURN NEW;
END;
$$;

-- Audit role changes trigger function
CREATE OR REPLACE FUNCTION public.audit_role_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM log_security_event(
      'role_granted',
      'user_roles',
      NEW.id,
      NULL,
      to_jsonb(NEW)
    );
  ELSIF TG_OP = 'DELETE' THEN
    PERFORM log_security_event(
      'role_revoked',
      'user_roles',
      OLD.id,
      to_jsonb(OLD),
      NULL
    );
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$;

-- REAM Intent trigger function
CREATE OR REPLACE FUNCTION public.trg_ream_intent_after_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE 
  tx TEXT;
BEGIN
  tx := ream_generate_txvk('intent', NEW.id, jsonb_build_object('initiator', NEW.initiator_id));
  PERFORM ream_audit_log('intent', NEW.id, 'txvk_created', NEW.initiator_id, jsonb_build_object('txvk', tx));
  RETURN NEW;
END;
$$;

-- REAM Validation trigger function
CREATE OR REPLACE FUNCTION public.trg_ream_validation_after_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE 
  tx TEXT;
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    tx := ream_generate_txvk('validation', NEW.id, jsonb_build_object('status', NEW.status));
    PERFORM ream_audit_log('validation', NEW.id, 'txvk_created', NEW.performed_by, jsonb_build_object('txvk', tx, 'status', NEW.status));
  END IF;
  RETURN NEW;
END;
$$;

-- ============================================
-- TRIGGERS
-- ============================================

-- Trigger: Update timestamps on profile update
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger: Update timestamps on properties update
CREATE TRIGGER update_properties_updated_at
    BEFORE UPDATE ON public.properties
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger: Update timestamps on property_tokens update
CREATE TRIGGER update_property_tokens_updated_at
    BEFORE UPDATE ON public.property_tokens
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger: Update timestamps on wallets update
CREATE TRIGGER update_wallets_updated_at
    BEFORE UPDATE ON public.wallets
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger: Handle new user signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Trigger: Update property interest count
CREATE TRIGGER trg_property_interest_count
    AFTER INSERT OR DELETE ON public.property_interest
    FOR EACH ROW
    EXECUTE FUNCTION public.update_property_interest_count();

-- Trigger: Audit role changes
CREATE TRIGGER audit_user_roles
    AFTER INSERT OR DELETE ON public.user_roles
    FOR EACH ROW
    EXECUTE FUNCTION public.audit_role_changes();

-- Trigger: REAM Intent TxVK generation
CREATE TRIGGER trg_ream_intent_txvk
    AFTER INSERT ON public.ream_intents
    FOR EACH ROW
    EXECUTE FUNCTION public.trg_ream_intent_after_insert();

-- Trigger: REAM Validation status tracking
CREATE TRIGGER trg_ream_validation_status
    AFTER UPDATE ON public.ream_validations
    FOR EACH ROW
    EXECUTE FUNCTION public.trg_ream_validation_after_update();

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_interest ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professional_validations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investment_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_investments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rt_trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rt_token_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ream_intents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ream_validations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ream_panels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ream_panel_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ream_lodgements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ream_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ream_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ream_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ream_custody ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ream_txvk ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ream_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_audit_log ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Users can view their own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles" ON public.profiles
    FOR SELECT USING (is_admin());

CREATE POLICY "Admins can update all profiles" ON public.profiles
    FOR UPDATE USING (is_admin());

-- User Roles Policies
CREATE POLICY "Users can view their own roles" ON public.user_roles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles" ON public.user_roles
    FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Professionals can manage roles" ON public.user_roles
    FOR ALL USING (has_role(auth.uid(), 'professional'));

-- Verification Documents Policies
CREATE POLICY "Users can view their own documents" ON public.verification_documents
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can upload their own documents" ON public.verification_documents
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Professionals can view all documents" ON public.verification_documents
    FOR SELECT USING (has_role(auth.uid(), 'professional'));

-- Properties Policies
CREATE POLICY "Property owners can manage their properties" ON public.properties
    FOR ALL USING (auth.uid() = owner_id);

CREATE POLICY "Professionals can view assigned properties" ON public.properties
    FOR SELECT USING (auth.uid() = professional_id OR has_role(auth.uid(), 'professional'));

CREATE POLICY "Everyone can view verified/tokenized properties" ON public.properties
    FOR SELECT USING (status IN ('verified', 'tokenized', 'listed'));

CREATE POLICY "Admins can manage all properties" ON public.properties
    FOR ALL USING (is_admin());

-- Property Interest Policies
CREATE POLICY "Users can view their own interest" ON public.property_interest
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create interest for listed properties" ON public.property_interest
    FOR INSERT WITH CHECK (
        auth.uid() = user_id AND
        EXISTS (SELECT 1 FROM properties WHERE id = property_interest.property_id AND status = 'listed')
    );

CREATE POLICY "Property owners can view interest in their properties" ON public.property_interest
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM properties WHERE id = property_interest.property_id AND owner_id = auth.uid())
    );

CREATE POLICY "Professionals can view all interest" ON public.property_interest
    FOR SELECT USING (has_role(auth.uid(), 'professional'));

CREATE POLICY "Admins can manage all interest" ON public.property_interest
    FOR ALL USING (is_admin());

-- Professional Validations Policies
CREATE POLICY "Professionals can manage their validations" ON public.professional_validations
    FOR ALL USING (auth.uid() = professional_id OR has_role(auth.uid(), 'professional'));

CREATE POLICY "Property owners can view validations for their properties" ON public.professional_validations
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM properties WHERE id = professional_validations.property_id AND owner_id = auth.uid())
    );

CREATE POLICY "Admins can manage all validations" ON public.professional_validations
    FOR ALL USING (is_admin());

-- Property Tokens Policies
CREATE POLICY "Everyone can view active tokens" ON public.property_tokens
    FOR SELECT USING (true);

CREATE POLICY "Property owners can manage their tokens" ON public.property_tokens
    FOR ALL USING (
        EXISTS (SELECT 1 FROM properties WHERE id = property_tokens.property_id AND owner_id = auth.uid())
    );

-- Investments Policies
CREATE POLICY "Investors can view their own investments" ON public.investments
    FOR SELECT USING (auth.uid() = investor_id);

CREATE POLICY "Investors can create investments" ON public.investments
    FOR INSERT WITH CHECK (auth.uid() = investor_id);

CREATE POLICY "Admins can view all investments" ON public.investments
    FOR SELECT USING (is_admin());

-- Investment Projects Policies
CREATE POLICY "Everyone can view investment projects" ON public.investment_projects
    FOR SELECT USING (true);

-- Project Investments Policies
CREATE POLICY "Users can view their own project investments" ON public.project_investments
    FOR SELECT USING (auth.uid() = investor_id);

CREATE POLICY "Users can create project investments" ON public.project_investments
    FOR INSERT WITH CHECK (auth.uid() = investor_id);

-- Transactions Policies
CREATE POLICY "Users can view their own transactions" ON public.transactions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own transactions" ON public.transactions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Wallets Policies
CREATE POLICY "Users can view their own wallet" ON public.wallets
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own wallet" ON public.wallets
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own wallet" ON public.wallets
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all wallets" ON public.wallets
    FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- RT Trades Policies
CREATE POLICY "Users can view their own trades" ON public.rt_trades
    FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "Users can create trades" ON public.rt_trades
    FOR INSERT WITH CHECK (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- RT Token Metrics Policies
CREATE POLICY "Everyone can view RT metrics" ON public.rt_token_metrics
    FOR SELECT USING (true);

-- Platform Fees Policies
CREATE POLICY "Only admins can view platform fees" ON public.platform_fees
    FOR SELECT USING (is_admin());

CREATE POLICY "Only admins can insert platform fees" ON public.platform_fees
    FOR INSERT WITH CHECK (is_admin());

-- REAM Intents Policies
CREATE POLICY "Users can view intents for their properties" ON public.ream_intents
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM properties WHERE id = ream_intents.property_id AND owner_id = auth.uid())
        OR has_role(auth.uid(), 'professional')
        OR is_admin()
    );

CREATE POLICY "Users can create intents for their properties" ON public.ream_intents
    FOR INSERT WITH CHECK (
        EXISTS (SELECT 1 FROM properties WHERE id = ream_intents.property_id AND owner_id = auth.uid())
        OR has_role(auth.uid(), 'professional')
    );

CREATE POLICY "Professionals can update intents" ON public.ream_intents
    FOR UPDATE USING (has_role(auth.uid(), 'professional') OR is_admin());

-- REAM Validations Policies
CREATE POLICY "Professionals can manage validations" ON public.ream_validations
    FOR ALL USING (has_role(auth.uid(), 'professional') OR is_admin());

CREATE POLICY "Property owners can view validations for their properties" ON public.ream_validations
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM ream_intents ri
            JOIN properties p ON ri.property_id = p.id
            WHERE ri.id = ream_validations.intent_id AND p.owner_id = auth.uid()
        )
    );

-- REAM Panels Policies
CREATE POLICY "Professionals can manage panels" ON public.ream_panels
    FOR ALL USING (has_role(auth.uid(), 'professional') OR is_admin());

CREATE POLICY "Professionals and owners can view panels" ON public.ream_panels
    FOR SELECT USING (
        has_role(auth.uid(), 'professional')
        OR is_admin()
        OR EXISTS (
            SELECT 1 FROM ream_intents ri
            JOIN properties p ON ri.property_id = p.id
            WHERE ri.id = ream_panels.intent_id AND p.owner_id = auth.uid()
        )
    );

-- REAM Panel Reviews Policies
CREATE POLICY "Professionals can manage panel reviews" ON public.ream_panel_reviews
    FOR ALL USING (has_role(auth.uid(), 'professional') OR is_admin());

-- REAM Lodgements Policies
CREATE POLICY "Professionals can manage lodgements" ON public.ream_lodgements
    FOR ALL USING (has_role(auth.uid(), 'professional') OR is_admin());

-- REAM Offers Policies
CREATE POLICY "Property owners and professionals can view offers" ON public.ream_offers
    FOR SELECT USING (
        has_role(auth.uid(), 'professional')
        OR is_admin()
        OR EXISTS (
            SELECT 1 FROM ream_intents ri
            JOIN properties p ON ri.property_id = p.id
            WHERE ri.id = ream_offers.intent_id AND p.owner_id = auth.uid()
        )
    );

CREATE POLICY "Professionals can create offers" ON public.ream_offers
    FOR INSERT WITH CHECK (has_role(auth.uid(), 'professional') OR is_admin());

CREATE POLICY "Property owners can accept/reject offers" ON public.ream_offers
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM ream_intents ri
            JOIN properties p ON ri.property_id = p.id
            WHERE ri.id = ream_offers.intent_id AND p.owner_id = auth.uid()
        )
        OR has_role(auth.uid(), 'professional')
        OR is_admin()
    );

-- REAM Contracts Policies
CREATE POLICY "System can manage contracts" ON public.ream_contracts
    FOR ALL USING (is_admin());

CREATE POLICY "Everyone can view executed contracts" ON public.ream_contracts
    FOR SELECT USING (status = 'executed');

-- REAM Tokens Policies
CREATE POLICY "System can manage tokens" ON public.ream_tokens
    FOR ALL USING (is_admin());

CREATE POLICY "Token owners can view their tokens" ON public.ream_tokens
    FOR SELECT USING (owner_id = auth.uid());

CREATE POLICY "Everyone can view minted tokens" ON public.ream_tokens
    FOR SELECT USING (status = 'minted');

-- REAM Custody Policies
CREATE POLICY "System can manage custody" ON public.ream_custody
    FOR ALL USING (is_admin());

CREATE POLICY "Token owners can view custody info" ON public.ream_custody
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM ream_tokens rt WHERE rt.id = ream_custody.token_id AND rt.owner_id = auth.uid())
    );

-- REAM TxVK Policies
CREATE POLICY "Everyone can view TxVK records" ON public.ream_txvk
    FOR SELECT USING (true);

CREATE POLICY "System can create TxVK records" ON public.ream_txvk
    FOR INSERT WITH CHECK (true);

-- REAM Audit Logs Policies
CREATE POLICY "Admins can view all audit logs" ON public.ream_audit_logs
    FOR SELECT USING (is_admin());

-- Document Uploads Policies
CREATE POLICY "Users can view their own documents" ON public.document_uploads
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can upload their own documents" ON public.document_uploads
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Professionals can view assigned property documents" ON public.document_uploads
    FOR SELECT USING (
        has_role(auth.uid(), 'professional')
        AND EXISTS (SELECT 1 FROM properties p WHERE p.id = document_uploads.property_id AND p.professional_id = auth.uid())
    );

CREATE POLICY "Admins can manage all documents" ON public.document_uploads
    FOR ALL USING (is_admin());

-- Email Queue Policies
CREATE POLICY "Only admins can manage email queue" ON public.email_queue
    FOR ALL USING (is_admin());

-- Security Audit Log Policies
CREATE POLICY "Only admins can view audit logs" ON public.security_audit_log
    FOR SELECT USING (is_admin());

-- ============================================
-- STORAGE BUCKETS & POLICIES
-- ============================================

-- Note: Storage buckets are created via Supabase Dashboard or CLI
-- Bucket: verification-documents (Private)
-- Bucket: validation-documents (Private)

-- Storage policies would be defined here but require Supabase-specific syntax
-- These are typically managed through the Supabase dashboard

-- ============================================
-- END OF SCHEMA
-- ============================================
