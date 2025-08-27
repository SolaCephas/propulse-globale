-- Create REAM Tokenization Protocol Tables and Functions

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create enums for REAM protocol
CREATE TYPE ream_intent_source AS ENUM ('owner','professional');
CREATE TYPE ream_professional_role AS ENUM ('lawyer','architect','valuer','estate_firm','other');
CREATE TYPE ream_validation_status AS ENUM ('pending','ok','no','revisions_required');
CREATE TYPE ream_offer_status AS ENUM ('pending','accepted','rejected','expired');
CREATE TYPE ream_contract_status AS ENUM ('draft','executed','cancelled');
CREATE TYPE ream_token_status AS ENUM ('minted','burned','suspended');

-- Add columns to existing properties table for REAM protocol
ALTER TABLE properties ADD COLUMN IF NOT EXISTS title_number text;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS geo jsonb;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS legal_description text;

-- REAM Intents table for property tokenization submissions
CREATE TABLE ream_intents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties(id),
  initiator_id uuid NOT NULL,
  initiator_professional_id uuid REFERENCES profiles(user_id),
  source ream_intent_source NOT NULL,
  summary text,
  status ream_validation_status DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on ream_intents
ALTER TABLE ream_intents ENABLE ROW LEVEL SECURITY;

-- RLS policies for ream_intents
CREATE POLICY "Users can create intents for their properties" ON ream_intents
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM properties 
      WHERE properties.id = ream_intents.property_id 
      AND properties.owner_id = auth.uid()
    ) OR
    has_role(auth.uid(), 'professional'::user_role)
  );

CREATE POLICY "Users can view intents for their properties" ON ream_intents
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM properties 
      WHERE properties.id = ream_intents.property_id 
      AND properties.owner_id = auth.uid()
    ) OR
    has_role(auth.uid(), 'professional'::user_role) OR
    is_admin()
  );

CREATE POLICY "Professionals can update intents" ON ream_intents
  FOR UPDATE USING (
    has_role(auth.uid(), 'professional'::user_role) OR
    is_admin()
  );

-- REAM Transaction Validation Keys (TxVK)
CREATE TABLE ream_txvk (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  txvk text NOT NULL UNIQUE,
  subject_type text NOT NULL,
  subject_id uuid,
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on ream_txvk
ALTER TABLE ream_txvk ENABLE ROW LEVEL SECURITY;

-- RLS policies for ream_txvk
CREATE POLICY "Everyone can view TxVK records" ON ream_txvk
  FOR SELECT USING (true);

CREATE POLICY "System can create TxVK records" ON ream_txvk
  FOR INSERT WITH CHECK (true);

-- REAM Validations table for A-level professional validations
CREATE TABLE ream_validations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  intent_id uuid NOT NULL REFERENCES ream_intents(id) ON DELETE CASCADE,
  performed_by uuid REFERENCES profiles(user_id),
  role ream_professional_role,
  status ream_validation_status DEFAULT 'pending',
  validation_report text,
  deficiencies text,
  indemnity_document_uri text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on ream_validations
ALTER TABLE ream_validations ENABLE ROW LEVEL SECURITY;

-- RLS policies for ream_validations
CREATE POLICY "Professionals can manage validations" ON ream_validations
  FOR ALL USING (
    has_role(auth.uid(), 'professional'::user_role) OR
    is_admin()
  );

CREATE POLICY "Property owners can view validations for their properties" ON ream_validations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM ream_intents ri 
      JOIN properties p ON ri.property_id = p.id
      WHERE ri.id = ream_validations.intent_id 
      AND p.owner_id = auth.uid()
    )
  );

-- REAM Lodgements table for Lawyer B document uploads
CREATE TABLE ream_lodgements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  intent_id uuid NOT NULL REFERENCES ream_intents(id) ON DELETE CASCADE,
  lodged_by uuid REFERENCES profiles(user_id),
  uploaded_documents jsonb,
  lodgement_receipt_uri text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on ream_lodgements
ALTER TABLE ream_lodgements ENABLE ROW LEVEL SECURITY;

-- RLS policies for ream_lodgements
CREATE POLICY "Professionals can manage lodgements" ON ream_lodgements
  FOR ALL USING (
    has_role(auth.uid(), 'professional'::user_role) OR
    is_admin()
  );

-- REAM Panels table for comprehensive assessment
CREATE TABLE ream_panels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  intent_id uuid NOT NULL REFERENCES ream_intents(id) ON DELETE CASCADE,
  status ream_validation_status DEFAULT 'pending',
  consolidated_report jsonb,
  marketability_score integer CHECK (marketability_score BETWEEN 1 AND 10),
  encumbrance_check boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on ream_panels
ALTER TABLE ream_panels ENABLE ROW LEVEL SECURITY;

-- RLS policies for ream_panels
CREATE POLICY "Professionals and owners can view panels" ON ream_panels
  FOR SELECT USING (
    has_role(auth.uid(), 'professional'::user_role) OR
    is_admin() OR
    EXISTS (
      SELECT 1 FROM ream_intents ri 
      JOIN properties p ON ri.property_id = p.id
      WHERE ri.id = ream_panels.intent_id 
      AND p.owner_id = auth.uid()
    )
  );

CREATE POLICY "Professionals can manage panels" ON ream_panels
  FOR ALL USING (
    has_role(auth.uid(), 'professional'::user_role) OR
    is_admin()
  );

-- REAM Panel Reviews table for individual professional assessments
CREATE TABLE ream_panel_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  panel_id uuid NOT NULL REFERENCES ream_panels(id) ON DELETE CASCADE,
  reviewer_professional_id uuid REFERENCES profiles(user_id),
  role ream_professional_role,
  review_report jsonb,
  status ream_validation_status DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on ream_panel_reviews
ALTER TABLE ream_panel_reviews ENABLE ROW LEVEL SECURITY;

-- RLS policies for ream_panel_reviews
CREATE POLICY "Professionals can manage panel reviews" ON ream_panel_reviews
  FOR ALL USING (
    has_role(auth.uid(), 'professional'::user_role) OR
    is_admin()
  );

-- REAM Offers table
CREATE TABLE ream_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  intent_id uuid NOT NULL REFERENCES ream_intents(id) ON DELETE CASCADE,
  generated_by uuid REFERENCES profiles(user_id),
  offer_amount numeric(20, 2),
  offer_currency varchar(3) DEFAULT 'USD',
  terms jsonb,
  status ream_offer_status DEFAULT 'pending',
  expires_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on ream_offers
ALTER TABLE ream_offers ENABLE ROW LEVEL SECURITY;

-- RLS policies for ream_offers
CREATE POLICY "Property owners and professionals can view offers" ON ream_offers
  FOR SELECT USING (
    has_role(auth.uid(), 'professional'::user_role) OR
    is_admin() OR
    EXISTS (
      SELECT 1 FROM ream_intents ri 
      JOIN properties p ON ri.property_id = p.id
      WHERE ri.id = ream_offers.intent_id 
      AND p.owner_id = auth.uid()
    )
  );

CREATE POLICY "Professionals can create offers" ON ream_offers
  FOR INSERT WITH CHECK (
    has_role(auth.uid(), 'professional'::user_role) OR
    is_admin()
  );

CREATE POLICY "Property owners can accept/reject offers" ON ream_offers
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM ream_intents ri 
      JOIN properties p ON ri.property_id = p.id
      WHERE ri.id = ream_offers.intent_id 
      AND p.owner_id = auth.uid()
    ) OR
    has_role(auth.uid(), 'professional'::user_role) OR
    is_admin()
  );

-- REAM Smart Contracts table
CREATE TABLE ream_contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id uuid NOT NULL REFERENCES ream_offers(id),
  contract_address text,
  contract_hash text,
  terms jsonb,
  status ream_contract_status DEFAULT 'draft',
  executed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on ream_contracts
ALTER TABLE ream_contracts ENABLE ROW LEVEL SECURITY;

-- RLS policies for ream_contracts
CREATE POLICY "Everyone can view executed contracts" ON ream_contracts
  FOR SELECT USING (status = 'executed');

CREATE POLICY "System can manage contracts" ON ream_contracts
  FOR ALL USING (is_admin());

-- REAM Tokens table (extends existing property_tokens)
CREATE TABLE ream_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties(id),
  owner_id uuid NOT NULL REFERENCES profiles(user_id),
  contract_id uuid REFERENCES ream_contracts(id),
  token_identifier text UNIQUE,
  token_metadata jsonb,
  status ream_token_status DEFAULT 'minted',
  minted_at timestamptz DEFAULT now()
);

-- Enable RLS on ream_tokens
ALTER TABLE ream_tokens ENABLE ROW LEVEL SECURITY;

-- RLS policies for ream_tokens
CREATE POLICY "Everyone can view minted tokens" ON ream_tokens
  FOR SELECT USING (status = 'minted');

CREATE POLICY "Token owners can view their tokens" ON ream_tokens
  FOR SELECT USING (owner_id = auth.uid());

CREATE POLICY "System can manage tokens" ON ream_tokens
  FOR ALL USING (is_admin());

-- REAM Custody table
CREATE TABLE ream_custody (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_id uuid NOT NULL REFERENCES ream_tokens(id),
  held_by text DEFAULT 'REAM',
  custody_metadata jsonb,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on ream_custody
ALTER TABLE ream_custody ENABLE ROW LEVEL SECURITY;

-- RLS policies for ream_custody
CREATE POLICY "Token owners can view custody info" ON ream_custody
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM ream_tokens rt
      WHERE rt.id = ream_custody.token_id
      AND rt.owner_id = auth.uid()
    )
  );

CREATE POLICY "System can manage custody" ON ream_custody
  FOR ALL USING (is_admin());

-- REAM Audit Logs
CREATE TABLE ream_audit_logs (
  id bigserial PRIMARY KEY,
  entity text,
  entity_id uuid,
  action text,
  performed_by uuid REFERENCES profiles(user_id),
  details jsonb,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on ream_audit_logs
ALTER TABLE ream_audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS policies for ream_audit_logs
CREATE POLICY "Admins can view all audit logs" ON ream_audit_logs
  FOR SELECT USING (is_admin());

-- Function to generate TxVK
CREATE OR REPLACE FUNCTION ream_generate_txvk(subject_type text, subject_id uuid, metadata jsonb DEFAULT '{}')
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  txvk_sequence bigint;
  date_str text;
  hash_part text;
  final_txvk text;
BEGIN
  -- Get next sequence number
  SELECT COALESCE(MAX(id), 0) + 1 INTO txvk_sequence FROM ream_txvk;
  
  -- Get date string
  date_str := to_char(now(), 'YYYYMMDD');
  
  -- Generate hash part from subject_id
  hash_part := encode(digest(subject_id::text, 'sha256'), 'hex');
  hash_part := substring(hash_part, 1, 8);
  
  -- Construct TxVK
  final_txvk := 'REAM-TX-' || upper(subject_type) || '-' || date_str || '-' || hash_part;
  
  -- Insert into table
  INSERT INTO ream_txvk (txvk, subject_type, subject_id, metadata)
  VALUES (final_txvk, subject_type, subject_id, metadata);
  
  RETURN final_txvk;
END;
$$;

-- Function to create audit log entry
CREATE OR REPLACE FUNCTION ream_audit_log(
  p_entity text,
  p_entity_id uuid,
  p_action text,
  p_performed_by uuid,
  p_details jsonb DEFAULT '{}'
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO ream_audit_logs (entity, entity_id, action, performed_by, details)
  VALUES (p_entity, p_entity_id, p_action, p_performed_by, p_details);
END;
$$;

-- Trigger function for intent creation
CREATE OR REPLACE FUNCTION trg_ream_intent_after_insert()
RETURNS trigger 
LANGUAGE plpgsql 
SECURITY DEFINER
AS $$
DECLARE 
  tx text;
BEGIN
  tx := ream_generate_txvk('intent', NEW.id, jsonb_build_object('initiator', NEW.initiator_id));
  PERFORM ream_audit_log('intent', NEW.id, 'txvk_created', NEW.initiator_id, jsonb_build_object('txvk', tx));
  RETURN NEW;
END;
$$;

-- Create trigger for intent creation
CREATE TRIGGER ream_intent_after_insert
  AFTER INSERT ON ream_intents
  FOR EACH ROW
  EXECUTE FUNCTION trg_ream_intent_after_insert();

-- Trigger function for validation updates
CREATE OR REPLACE FUNCTION trg_ream_validation_after_update()
RETURNS trigger 
LANGUAGE plpgsql 
SECURITY DEFINER
AS $$
DECLARE 
  tx text;
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    tx := ream_generate_txvk('validation', NEW.id, jsonb_build_object('status', NEW.status));
    PERFORM ream_audit_log('validation', NEW.id, 'txvk_created', NEW.performed_by, jsonb_build_object('txvk', tx, 'status', NEW.status));
  END IF;
  RETURN NEW;
END;
$$;

-- Create trigger for validation updates
CREATE TRIGGER ream_validation_after_update
  AFTER UPDATE ON ream_validations
  FOR EACH ROW
  EXECUTE FUNCTION trg_ream_validation_after_update();

-- Indexes for performance
CREATE INDEX idx_ream_intents_property ON ream_intents(property_id);
CREATE INDEX idx_ream_intents_initiator ON ream_intents(initiator_id);
CREATE INDEX idx_ream_validations_intent ON ream_validations(intent_id);
CREATE INDEX idx_ream_panels_intent ON ream_panels(intent_id);
CREATE INDEX idx_ream_offers_intent ON ream_offers(intent_id);
CREATE INDEX idx_ream_tokens_property ON ream_tokens(property_id);
CREATE INDEX idx_ream_audit_entity ON ream_audit_logs(entity, entity_id);