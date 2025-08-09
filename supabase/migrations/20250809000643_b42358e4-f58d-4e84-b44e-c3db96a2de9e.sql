-- Create storage buckets for document uploads
INSERT INTO storage.buckets (id, name, public) VALUES 
('validation-documents', 'validation-documents', false),
('verification-documents', 'verification-documents', false);

-- Create storage policies for validation documents
CREATE POLICY "Professionals can upload validation documents" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'validation-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Professionals can view validation documents" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'validation-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Create storage policies for verification documents
CREATE POLICY "Users can upload verification documents" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'verification-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their verification documents" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'verification-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Professionals can view all verification documents" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'verification-documents' AND has_role(auth.uid(), 'professional'::user_role));

-- Update document_type enum to include professional validation document types
ALTER TYPE document_type ADD VALUE IF NOT EXISTS 'property_deed';
ALTER TYPE document_type ADD VALUE IF NOT EXISTS 'survey_report';
ALTER TYPE document_type ADD VALUE IF NOT EXISTS 'inspection_report';
ALTER TYPE document_type ADD VALUE IF NOT EXISTS 'appraisal_report';
ALTER TYPE document_type ADD VALUE IF NOT EXISTS 'legal_documents';
ALTER TYPE document_type ADD VALUE IF NOT EXISTS 'insurance_documents';
ALTER TYPE document_type ADD VALUE IF NOT EXISTS 'tax_documents';
ALTER TYPE document_type ADD VALUE IF NOT EXISTS 'permit_documents';
ALTER TYPE document_type ADD VALUE IF NOT EXISTS 'environmental_report';
ALTER TYPE document_type ADD VALUE IF NOT EXISTS 'other';

-- Update property_status enum to match what's being used in code
ALTER TYPE property_status ADD VALUE IF NOT EXISTS 'pending';
ALTER TYPE property_status ADD VALUE IF NOT EXISTS 'under_validation';