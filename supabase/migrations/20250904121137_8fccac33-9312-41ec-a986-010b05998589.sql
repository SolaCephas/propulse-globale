-- Add missing enum values for REAM workflow
ALTER TYPE ream_validation_status ADD VALUE IF NOT EXISTS 'validated';
ALTER TYPE ream_validation_status ADD VALUE IF NOT EXISTS 'approved';