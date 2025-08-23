-- Create professional validations and property tokens with correct enum values
-- Create professional validations for all properties
INSERT INTO public.professional_validations (property_id, professional_id, estimated_value, validation_report, status, completed_at)
SELECT 
    id as property_id,
    professional_id,
    validated_value as estimated_value,
    CASE 
        WHEN property_type = 'house' THEN 'Comprehensive property assessment completed. Structure is sound, all systems operational. Market analysis confirms valuation based on comparable sales in the area. Property meets all regulatory requirements.'
        WHEN property_type = 'apartment' THEN 'Detailed apartment evaluation completed. Unit condition excellent, building amenities assessed. Location premium factored into valuation. All documentation verified and compliant.'
        ELSE 'Commercial property evaluation completed. Income potential assessed, tenant quality verified. Market conditions favorable. All zoning and regulatory compliance confirmed.'
    END as validation_report,
    'approved' as status,  -- Using correct enum value
    validated_at as completed_at
FROM public.properties
WHERE status = 'tokenized';

-- Create property tokens for all tokenized properties  
INSERT INTO public.property_tokens (property_id, token_name, token_symbol, total_supply, available_supply, price_per_token)
SELECT 
    id as property_id,
    CASE 
        WHEN property_type = 'house' THEN CONCAT('REAM-', UPPER(SUBSTRING(title FROM 1 FOR 3)), '-HSE')
        WHEN property_type = 'apartment' THEN CONCAT('REAM-', UPPER(SUBSTRING(title FROM 1 FOR 3)), '-APT') 
        ELSE CONCAT('REAM-', UPPER(SUBSTRING(title FROM 1 FOR 3)), '-COM')
    END as token_name,
    CASE 
        WHEN property_type = 'house' THEN CONCAT(UPPER(SUBSTRING(title FROM 1 FOR 3)), 'HSE')
        WHEN property_type = 'apartment' THEN CONCAT(UPPER(SUBSTRING(title FROM 1 FOR 3)), 'APT')
        ELSE CONCAT(UPPER(SUBSTRING(title FROM 1 FOR 3)), 'COM')
    END as token_symbol,
    ROUND(validated_value / 1000, 0) as total_supply,  -- 1 token = $1000 
    ROUND(validated_value / 1000 * 0.8, 0) as available_supply,  -- 80% available for investment
    1000 as price_per_token  -- $1000 per token
FROM public.properties
WHERE status = 'tokenized';