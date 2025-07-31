-- Update existing enums to match new schema
DROP TYPE IF EXISTS property_type CASCADE;
CREATE TYPE property_type AS ENUM ('residential', 'commercial', 'industrial', 'land');

DROP TYPE IF EXISTS property_status CASCADE;
CREATE TYPE property_status AS ENUM ('draft', 'pending_validation', 'verified', 'rejected', 'tokenized');

DROP TYPE IF EXISTS user_role CASCADE;
CREATE TYPE user_role AS ENUM ('owner', 'investor', 'professional');

DROP TYPE IF EXISTS verification_status CASCADE;
CREATE TYPE verification_status AS ENUM ('pending', 'verified', 'rejected');

DROP TYPE IF EXISTS document_type CASCADE;
CREATE TYPE document_type AS ENUM ('passport', 'driver_license', 'proof_of_address');

DROP TYPE IF EXISTS transaction_type CASCADE;
CREATE TYPE transaction_type AS ENUM ('token_purchase', 'token_sale', 'withdrawal', 'deposit');

DROP TYPE IF EXISTS transaction_status CASCADE;
CREATE TYPE transaction_status AS ENUM ('pending', 'completed', 'failed');

DROP TYPE IF EXISTS validation_status CASCADE;
CREATE TYPE validation_status AS ENUM ('pending', 'approved', 'rejected');

-- Drop existing tables that will be recreated
DROP TABLE IF EXISTS investments CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS property_tokens CASCADE;
DROP TABLE IF EXISTS professional_validations CASCADE;
DROP TABLE IF EXISTS verification_documents CASCADE;
DROP TABLE IF EXISTS user_roles CASCADE;
DROP TABLE IF EXISTS properties CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- Create users profiles table (replaces existing profiles)
CREATE TABLE public.profiles (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL UNIQUE,
    email TEXT NOT NULL,
    full_name TEXT,
    phone TEXT,
    country TEXT,
    city TEXT,
    address TEXT,
    date_of_birth DATE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user roles table
CREATE TABLE public.user_roles (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    role user_role NOT NULL DEFAULT 'investor',
    assigned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    FOREIGN KEY (user_id) REFERENCES profiles(user_id)
);

-- Create verification documents table
CREATE TABLE public.verification_documents (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    document_type document_type NOT NULL,
    document_url TEXT NOT NULL,
    status verification_status NOT NULL DEFAULT 'pending',
    uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    verified_at TIMESTAMP WITH TIME ZONE,
    verified_by UUID,
    notes TEXT,
    FOREIGN KEY (user_id) REFERENCES profiles(user_id)
);

-- Create properties table
CREATE TABLE public.properties (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    owner_id UUID NOT NULL,
    professional_id UUID,
    title TEXT NOT NULL,
    description TEXT,
    property_type property_type NOT NULL,
    status property_status NOT NULL DEFAULT 'draft',
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    country TEXT NOT NULL,
    latitude NUMERIC(10, 6),
    longitude NUMERIC(10, 6),
    total_area NUMERIC(12, 2),
    built_area NUMERIC(12, 2),
    bedrooms INTEGER,
    bathrooms NUMERIC(3, 1),
    year_built INTEGER,
    estimated_value NUMERIC(15, 2),
    validated_value NUMERIC(15, 2),
    images TEXT[],
    documents TEXT[],
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    validated_at TIMESTAMP WITH TIME ZONE,
    tokenized_at TIMESTAMP WITH TIME ZONE,
    FOREIGN KEY (owner_id) REFERENCES profiles(user_id),
    FOREIGN KEY (professional_id) REFERENCES profiles(user_id)
);

-- Create professional validations table
CREATE TABLE public.professional_validations (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    property_id UUID NOT NULL,
    professional_id UUID NOT NULL,
    validation_report TEXT NOT NULL,
    estimated_value NUMERIC(15, 2) NOT NULL,
    validation_documents TEXT[],
    status validation_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    completed_at TIMESTAMP WITH TIME ZONE,
    FOREIGN KEY (property_id) REFERENCES properties(id),
    FOREIGN KEY (professional_id) REFERENCES profiles(user_id)
);

-- Create property tokens table
CREATE TABLE public.property_tokens (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    property_id UUID NOT NULL,
    token_symbol TEXT NOT NULL,
    token_name TEXT NOT NULL,
    total_supply NUMERIC(20, 2) NOT NULL,
    available_supply NUMERIC(20, 2) NOT NULL,
    price_per_token NUMERIC(20, 2) NOT NULL,
    blockchain_address TEXT,
    contract_address TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    FOREIGN KEY (property_id) REFERENCES properties(id)
);

-- Create transactions table
CREATE TABLE public.transactions (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    property_id UUID,
    transaction_type transaction_type NOT NULL,
    amount NUMERIC(20, 2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'USD',
    transaction_hash TEXT,
    status transaction_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    completed_at TIMESTAMP WITH TIME ZONE,
    FOREIGN KEY (user_id) REFERENCES profiles(user_id),
    FOREIGN KEY (property_id) REFERENCES properties(id)
);

-- Create investments table
CREATE TABLE public.investments (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    investor_id UUID NOT NULL,
    property_id UUID NOT NULL,
    token_id UUID NOT NULL,
    tokens_purchased NUMERIC(20, 2) NOT NULL,
    price_per_token NUMERIC(20, 2) NOT NULL,
    total_amount NUMERIC(20, 2) NOT NULL,
    transaction_hash TEXT,
    purchased_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    FOREIGN KEY (investor_id) REFERENCES profiles(user_id),
    FOREIGN KEY (property_id) REFERENCES properties(id),
    FOREIGN KEY (token_id) REFERENCES property_tokens(id)
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professional_validations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investments ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for profiles
CREATE POLICY "Users can view their own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = user_id);

-- Create helper function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role user_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$function$;

-- Create RLS policies for user_roles
CREATE POLICY "Users can view their own roles" ON public.user_roles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Professionals can manage roles" ON public.user_roles
    FOR ALL USING (has_role(auth.uid(), 'professional'));

-- Create RLS policies for verification_documents
CREATE POLICY "Users can view their own documents" ON public.verification_documents
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can upload their own documents" ON public.verification_documents
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Professionals can view all documents" ON public.verification_documents
    FOR SELECT USING (has_role(auth.uid(), 'professional'));

-- Create RLS policies for properties
CREATE POLICY "Property owners can manage their properties" ON public.properties
    FOR ALL USING (auth.uid() = owner_id);

CREATE POLICY "Everyone can view verified/tokenized properties" ON public.properties
    FOR SELECT USING (status IN ('verified', 'tokenized'));

CREATE POLICY "Professionals can view assigned properties" ON public.properties
    FOR SELECT USING (auth.uid() = professional_id OR has_role(auth.uid(), 'professional'));

-- Create RLS policies for professional_validations
CREATE POLICY "Property owners can view validations for their properties" ON public.professional_validations
    FOR SELECT USING (EXISTS (
        SELECT 1 FROM properties 
        WHERE properties.id = professional_validations.property_id 
        AND properties.owner_id = auth.uid()
    ));

CREATE POLICY "Professionals can manage their validations" ON public.professional_validations
    FOR ALL USING (auth.uid() = professional_id OR has_role(auth.uid(), 'professional'));

-- Create RLS policies for property_tokens
CREATE POLICY "Everyone can view active tokens" ON public.property_tokens
    FOR SELECT USING (true);

CREATE POLICY "Property owners can manage their tokens" ON public.property_tokens
    FOR ALL USING (EXISTS (
        SELECT 1 FROM properties 
        WHERE properties.id = property_tokens.property_id 
        AND properties.owner_id = auth.uid()
    ));

-- Create RLS policies for transactions
CREATE POLICY "Users can view their own transactions" ON public.transactions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own transactions" ON public.transactions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create RLS policies for investments
CREATE POLICY "Investors can view their own investments" ON public.investments
    FOR SELECT USING (auth.uid() = investor_id);

CREATE POLICY "Investors can create investments" ON public.investments
    FOR INSERT WITH CHECK (auth.uid() = investor_id);

-- Create indexes for better performance
CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX idx_verification_documents_user_id ON verification_documents(user_id);
CREATE INDEX idx_properties_owner_id ON properties(owner_id);
CREATE INDEX idx_professional_validations_property_id ON professional_validations(property_id);
CREATE INDEX idx_property_tokens_property_id ON property_tokens(property_id);
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_investments_investor_id ON investments(investor_id);
CREATE INDEX idx_investments_property_id ON investments(property_id);

-- Create triggers for updated_at columns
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

-- Create function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name)
  VALUES (
    NEW.id, 
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name')
  );
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'investor');
  
  RETURN NEW;
END;
$function$;

-- Create trigger for new user registration
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();