-- Create custom types for the REAM platform
CREATE TYPE public.user_role AS ENUM ('guest', 'investor', 'owner', 'professional', 'admin');
CREATE TYPE public.property_type AS ENUM ('land', 'residential', 'commercial', 'off_plan');
CREATE TYPE public.property_status AS ENUM ('draft', 'pending_validation', 'validated', 'tokenized', 'active', 'inactive');
CREATE TYPE public.verification_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE public.transaction_type AS ENUM ('buy', 'sell', 'dividend', 'fee');

-- Profiles table for additional user information
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  email TEXT NOT NULL,
  full_name TEXT,
  phone TEXT,
  address TEXT,
  city TEXT,
  country TEXT,
  date_of_birth DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- User roles table
CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  role user_role NOT NULL DEFAULT 'guest',
  assigned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Properties table for real estate assets
CREATE TABLE public.properties (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID NOT NULL,
  professional_id UUID,
  title TEXT NOT NULL,
  description TEXT,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  property_type property_type NOT NULL,
  status property_status NOT NULL DEFAULT 'draft',
  latitude NUMERIC,
  longitude NUMERIC,
  total_area NUMERIC,
  built_area NUMERIC,
  bedrooms INTEGER,
  bathrooms INTEGER,
  year_built INTEGER,
  estimated_value NUMERIC,
  validated_value NUMERIC,
  images TEXT[],
  documents TEXT[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  validated_at TIMESTAMP WITH TIME ZONE,
  tokenized_at TIMESTAMP WITH TIME ZONE
);

-- Property tokens table for tokenization
CREATE TABLE public.property_tokens (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id UUID NOT NULL,
  token_name TEXT NOT NULL,
  token_symbol TEXT NOT NULL,
  total_supply NUMERIC NOT NULL,
  available_supply NUMERIC NOT NULL,
  price_per_token NUMERIC NOT NULL,
  blockchain_address TEXT,
  contract_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Professional validations table
CREATE TABLE public.professional_validations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id UUID NOT NULL,
  professional_id UUID NOT NULL,
  status verification_status NOT NULL DEFAULT 'pending',
  estimated_value NUMERIC,
  validation_report TEXT,
  validation_documents TEXT[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Investments table for tracking token purchases
CREATE TABLE public.investments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  investor_id UUID NOT NULL,
  property_id UUID NOT NULL,
  token_id UUID NOT NULL,
  tokens_purchased NUMERIC NOT NULL,
  price_per_token NUMERIC NOT NULL,
  total_amount NUMERIC NOT NULL,
  transaction_hash TEXT,
  purchased_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Transactions table for all financial activities
CREATE TABLE public.transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  property_id UUID,
  transaction_type transaction_type NOT NULL,
  amount NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'pending',
  transaction_hash TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Verification documents table
CREATE TABLE public.verification_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  document_type TEXT NOT NULL,
  document_url TEXT NOT NULL,
  status verification_status NOT NULL DEFAULT 'pending',
  uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  verified_at TIMESTAMP WITH TIME ZONE,
  verified_by UUID,
  notes TEXT
);

-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professional_validations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_documents ENABLE ROW LEVEL SECURITY;

-- Create security definer functions to avoid RLS recursion
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role user_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS user_role
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.user_roles WHERE user_id = auth.uid() LIMIT 1
$$;

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create function to handle new users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name)
  VALUES (
    NEW.id, 
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name')
  );
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'guest');
  
  RETURN NEW;
END;
$$;

-- Create trigger for new users
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_properties_updated_at
  BEFORE UPDATE ON public.properties
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_property_tokens_updated_at
  BEFORE UPDATE ON public.property_tokens
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
  ON public.user_roles FOR ALL
  USING (has_role(auth.uid(), 'admin'));

-- RLS Policies for properties
CREATE POLICY "Property owners can manage their properties"
  ON public.properties FOR ALL
  USING (auth.uid() = owner_id);

CREATE POLICY "Professionals can view assigned properties"
  ON public.properties FOR SELECT
  USING (auth.uid() = professional_id OR has_role(auth.uid(), 'professional'));

CREATE POLICY "Everyone can view validated properties"
  ON public.properties FOR SELECT
  USING (status IN ('validated', 'tokenized', 'active'));

-- RLS Policies for property_tokens
CREATE POLICY "Property owners can manage their tokens"
  ON public.property_tokens FOR ALL
  USING (EXISTS (
    SELECT 1 FROM properties 
    WHERE properties.id = property_tokens.property_id 
    AND properties.owner_id = auth.uid()
  ));

CREATE POLICY "Everyone can view active tokens"
  ON public.property_tokens FOR SELECT
  USING (true);

-- RLS Policies for professional_validations
CREATE POLICY "Professionals can manage their validations"
  ON public.professional_validations FOR ALL
  USING (auth.uid() = professional_id OR has_role(auth.uid(), 'professional'));

CREATE POLICY "Property owners can view validations for their properties"
  ON public.professional_validations FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM properties 
    WHERE properties.id = professional_validations.property_id 
    AND properties.owner_id = auth.uid()
  ));

-- RLS Policies for investments
CREATE POLICY "Investors can view their own investments"
  ON public.investments FOR SELECT
  USING (auth.uid() = investor_id);

CREATE POLICY "Investors can create investments"
  ON public.investments FOR INSERT
  WITH CHECK (auth.uid() = investor_id);

-- RLS Policies for transactions
CREATE POLICY "Users can view their own transactions"
  ON public.transactions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own transactions"
  ON public.transactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for verification_documents
CREATE POLICY "Users can view their own documents"
  ON public.verification_documents FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can upload their own documents"
  ON public.verification_documents FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins and professionals can view all documents"
  ON public.verification_documents FOR SELECT
  USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'professional'));