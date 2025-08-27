-- Fix security issues from linter warnings

-- Fix search_path for functions to prevent security vulnerabilities
CREATE OR REPLACE FUNCTION ream_generate_txvk(subject_type text, subject_id uuid, metadata jsonb DEFAULT '{}')
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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
SET search_path = public
AS $$
BEGIN
  INSERT INTO ream_audit_logs (entity, entity_id, action, performed_by, details)
  VALUES (p_entity, p_entity_id, p_action, p_performed_by, p_details);
END;
$$;

CREATE OR REPLACE FUNCTION trg_ream_intent_after_insert()
RETURNS trigger 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE 
  tx text;
BEGIN
  tx := ream_generate_txvk('intent', NEW.id, jsonb_build_object('initiator', NEW.initiator_id));
  PERFORM ream_audit_log('intent', NEW.id, 'txvk_created', NEW.initiator_id, jsonb_build_object('txvk', tx));
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION trg_ream_validation_after_update()
RETURNS trigger 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = public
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