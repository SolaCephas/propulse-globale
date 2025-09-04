-- Add missing enum values for REAM workflow
ALTER TYPE ream_validation_status ADD VALUE 'validated';
ALTER TYPE ream_validation_status ADD VALUE 'approved';

-- Add missing professional roles for comprehensive panel
ALTER TYPE professional_role ADD VALUE 'lawyer_a';
ALTER TYPE professional_role ADD VALUE 'lawyer_b'; 
ALTER TYPE professional_role ADD VALUE 'law_firm_x';
ALTER TYPE professional_role ADD VALUE 'architectural_practice_y';
ALTER TYPE professional_role ADD VALUE 'estate_valuer_v';