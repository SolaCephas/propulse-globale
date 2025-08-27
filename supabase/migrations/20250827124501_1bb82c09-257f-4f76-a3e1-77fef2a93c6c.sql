-- Add listed status to property_status enum
ALTER TYPE property_status ADD VALUE 'listed';

-- Add new fields to properties table for listed properties
ALTER TABLE properties 
ADD COLUMN completion_percentage INTEGER DEFAULT 0 CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
ADD COLUMN external_listing_url TEXT,
ADD COLUMN external_listing_platform TEXT,
ADD COLUMN listed_since TIMESTAMP WITH TIME ZONE DEFAULT now(),
ADD COLUMN pre_tokenization_interest_count INTEGER DEFAULT 0;

-- Create table for tracking user interest in listed properties
CREATE TABLE property_interest (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  interest_type TEXT NOT NULL CHECK (interest_type IN ('interest', 'pre_bid')),
  anonymous BOOLEAN DEFAULT false,
  pre_bid_amount NUMERIC,
  message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(property_id, user_id, interest_type)
);

-- Enable RLS on property_interest
ALTER TABLE property_interest ENABLE ROW LEVEL SECURITY;

-- RLS policies for property_interest
CREATE POLICY "Users can create interest for listed properties" 
ON property_interest FOR INSERT 
WITH CHECK (
  auth.uid() = user_id AND 
  EXISTS (
    SELECT 1 FROM properties 
    WHERE id = property_id AND status = 'listed'
  )
);

CREATE POLICY "Users can view their own interest" 
ON property_interest FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Property owners can view interest in their properties" 
ON property_interest FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM properties 
    WHERE id = property_id AND owner_id = auth.uid()
  )
);

CREATE POLICY "Professionals can view all interest" 
ON property_interest FOR SELECT 
USING (has_role(auth.uid(), 'professional'::user_role));

CREATE POLICY "Admins can manage all interest" 
ON property_interest FOR ALL 
USING (is_admin());

-- Function to update interest count
CREATE OR REPLACE FUNCTION update_property_interest_count()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql;

-- Trigger to automatically update interest count
CREATE TRIGGER update_property_interest_count_trigger
  AFTER INSERT OR DELETE ON property_interest
  FOR EACH ROW
  EXECUTE FUNCTION update_property_interest_count();