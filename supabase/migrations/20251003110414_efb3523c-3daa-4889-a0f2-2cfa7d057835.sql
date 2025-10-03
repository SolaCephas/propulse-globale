-- ============================================
-- CRITICAL SECURITY FIXES
-- ============================================

-- 1. Add RLS policies to platform_fees table (CRITICAL)
CREATE POLICY "Only admins can view platform fees"
ON public.platform_fees
FOR SELECT
USING (is_admin());

CREATE POLICY "Only admins can insert platform fees"
ON public.platform_fees
FOR INSERT
WITH CHECK (is_admin());

-- 2. Fix function search_path issues
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role user_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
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
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.user_roles WHERE user_id = auth.uid() LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_roles.user_id = $1
      AND role = 'admin'
  )
$$;

-- 3. Create secure view for public properties (masks owner_id)
CREATE OR REPLACE VIEW public.properties_public AS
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
FROM public.properties
WHERE status IN ('verified', 'tokenized', 'listed');

-- Grant access to the view
GRANT SELECT ON public.properties_public TO authenticated;
GRANT SELECT ON public.properties_public TO anon;

-- 4. Add stricter profile privacy policy
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
ON public.profiles
FOR SELECT
USING (auth.uid() = user_id);

-- Admins can view all profiles (already exists but ensuring it's correct)
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles"
ON public.profiles
FOR SELECT
USING (is_admin());

-- 5. Add email notification queue table
CREATE TABLE IF NOT EXISTS public.email_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_email text NOT NULL,
  recipient_user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  subject text NOT NULL,
  body text NOT NULL,
  template_name text,
  template_data jsonb DEFAULT '{}',
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  error_message text,
  created_at timestamp with time zone DEFAULT now(),
  sent_at timestamp with time zone
);

ALTER TABLE public.email_queue ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Only admins can manage email queue"
ON public.email_queue
FOR ALL
USING (is_admin());

-- 6. Add audit logging for sensitive operations
CREATE TABLE IF NOT EXISTS public.security_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action text NOT NULL,
  table_name text,
  record_id uuid,
  old_values jsonb,
  new_values jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamp with time zone DEFAULT now()
);

ALTER TABLE public.security_audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Only admins can view audit logs"
ON public.security_audit_log
FOR SELECT
USING (is_admin());

-- 7. Create function to log security events
CREATE OR REPLACE FUNCTION public.log_security_event(
  p_action text,
  p_table_name text DEFAULT NULL,
  p_record_id uuid DEFAULT NULL,
  p_old_values jsonb DEFAULT NULL,
  p_new_values jsonb DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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

-- 8. Add trigger to log role changes
CREATE OR REPLACE FUNCTION public.audit_role_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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

DROP TRIGGER IF EXISTS audit_role_changes_trigger ON public.user_roles;
CREATE TRIGGER audit_role_changes_trigger
  AFTER INSERT OR DELETE ON public.user_roles
  FOR EACH ROW
  EXECUTE FUNCTION public.audit_role_changes();

-- 9. Add document upload tracking table with proper validation
CREATE TABLE IF NOT EXISTS public.document_uploads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id uuid REFERENCES public.properties(id) ON DELETE CASCADE,
  intent_id uuid REFERENCES public.ream_intents(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  file_path text NOT NULL,
  file_size bigint NOT NULL CHECK (file_size > 0 AND file_size <= 52428800), -- Max 50MB
  file_type text NOT NULL,
  document_type text NOT NULL CHECK (document_type IN ('title_deed', 'identity', 'valuation', 'legal', 'other')),
  status text DEFAULT 'uploaded' CHECK (status IN ('uploaded', 'verified', 'rejected')),
  verified_by uuid REFERENCES auth.users(id),
  verified_at timestamp with time zone,
  rejection_reason text,
  created_at timestamp with time zone DEFAULT now()
);

ALTER TABLE public.document_uploads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can upload their own documents"
ON public.document_uploads
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own documents"
ON public.document_uploads
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Professionals can view assigned property documents"
ON public.document_uploads
FOR SELECT
USING (
  has_role(auth.uid(), 'professional') AND (
    EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = document_uploads.property_id
      AND p.professional_id = auth.uid()
    )
  )
);

CREATE POLICY "Admins can manage all documents"
ON public.document_uploads
FOR ALL
USING (is_admin());

-- 10. Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_email_queue_status ON public.email_queue(status) WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS idx_document_uploads_user ON public.document_uploads(user_id);
CREATE INDEX IF NOT EXISTS idx_document_uploads_property ON public.document_uploads(property_id);
CREATE INDEX IF NOT EXISTS idx_security_audit_user ON public.security_audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_security_audit_created ON public.security_audit_log(created_at DESC);

-- 11. Add email notification helper function
CREATE OR REPLACE FUNCTION public.queue_email(
  p_recipient_email text,
  p_recipient_user_id uuid,
  p_subject text,
  p_body text,
  p_template_name text DEFAULT NULL,
  p_template_data jsonb DEFAULT '{}'
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email_id uuid;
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