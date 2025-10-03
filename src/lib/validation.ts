import { z } from "zod";

// Common validation schemas
export const emailSchema = z.string().email("Invalid email address").max(255, "Email is too long");

export const phoneSchema = z.string()
  .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number format")
  .optional()
  .or(z.literal(""));

export const nameSchema = z.string()
  .min(2, "Name must be at least 2 characters")
  .max(100, "Name is too long")
  .trim();

export const addressSchema = z.string()
  .min(5, "Address is too short")
  .max(500, "Address is too long")
  .trim();

export const passwordSchema = z.string()
  .min(8, "Password must be at least 8 characters")
  .max(100, "Password is too long")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number");

// Profile validation
export const profileSchema = z.object({
  full_name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  address: addressSchema.optional(),
  city: z.string().max(100).optional(),
  country: z.string().max(100).optional(),
  date_of_birth: z.string().optional()
});

// Property validation
export const propertySchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(200, "Title is too long").trim(),
  description: z.string().min(20, "Description must be at least 20 characters").max(2000, "Description is too long").trim(),
  property_type: z.string().min(1, "Property type is required"),
  address: addressSchema,
  city: z.string().min(2, "City is required").max(100),
  country: z.string().min(2, "Country is required").max(100),
  total_area: z.number().positive("Area must be positive").optional(),
  bedrooms: z.number().int().min(0, "Bedrooms must be 0 or more").optional(),
  bathrooms: z.number().positive("Bathrooms must be positive").optional(),
  year_built: z.number()
    .int()
    .min(1800, "Year must be after 1800")
    .max(new Date().getFullYear(), "Year cannot be in the future")
    .optional(),
  estimated_value: z.number().positive("Estimated value must be positive").optional()
});

// Interest submission validation
export const interestSchema = z.object({
  interest_type: z.string().min(1, "Interest type is required"),
  message: z.string().max(1000, "Message is too long").optional(),
  pre_bid_amount: z.number().positive("Amount must be positive").optional(),
  anonymous: z.boolean().optional()
});

// Investment validation
export const investmentSchema = z.object({
  amount: z.number()
    .positive("Investment amount must be positive")
    .max(10000000, "Investment amount is too large"),
  tokens_purchased: z.number()
    .positive("Tokens must be positive")
    .int("Tokens must be a whole number")
});

// Document upload validation
export const documentUploadSchema = z.object({
  document_type: z.enum(["title_deed", "identity", "valuation", "legal", "other"]),
  file: z.instanceof(File)
    .refine(file => file.size <= 50 * 1024 * 1024, "File size must be less than 50MB")
    .refine(
      file => ["application/pdf", "image/jpeg", "image/png", "image/jpg", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(file.type),
      "Invalid file type"
    )
});

// REAM validation report schema
export const validationReportSchema = z.object({
  role: z.enum(["surveyor", "valuer", "lawyer", "engineer"]),
  validation_report: z.string().min(50, "Report must be at least 50 characters").max(5000, "Report is too long"),
  status: z.enum(["approved", "rejected", "pending"])
});

// Helper function to sanitize HTML input (prevent XSS)
export const sanitizeHtml = (input: string): string => {
  return input
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
};

// Helper to validate and sanitize form data
export const validateAndSanitize = <T extends z.ZodType>(
  schema: T,
  data: unknown
): z.infer<T> | { error: string } => {
  try {
    const validated = schema.parse(data);
    return validated;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: error.errors[0].message };
    }
    return { error: "Validation failed" };
  }
};
