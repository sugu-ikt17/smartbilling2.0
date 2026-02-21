// src/lib/validators.ts
import { z } from "zod";

/**
 * Common primitives
 */
export const idSchema = z.string().min(1);
export const emailSchema = z.string().email();
export const currencySchema = z.string().min(3).max(3); // "USD", "INR", etc (basic)
export const regionSchema = z.string().min(2).max(8);   // "IN", "EU", "US" etc

// Accepts yyyy-mm-dd (HTML date input)
export const dateOnlySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (expected yyyy-mm-dd)");

/**
 * Auth / Signup
 */
export const signupSchema = z.object({
  businessName: z.string().min(2, "Business name is required"),
  email: emailSchema,
  password: z.string().min(8, "Password must be at least 8 characters"),
  gstVatNumber: z.string().optional().nullable(),
  region: regionSchema,
  currency: currencySchema,
});

/**
 * Clients
 */
export const clientCreateSchema = z.object({
  businessId: idSchema,
  name: z.string().min(2, "Client name is required"),
  email: z.string().email().optional().or(z.literal("")).nullable(),
  phone: z.string().optional().or(z.literal("")).nullable(),
  address: z.string().optional().or(z.literal("")).nullable(),
});

/**
 * Invoices
 */
export const invoiceItemInputSchema = z.object({
  description: z.string().min(1, "Item description required"),
  quantity: z.number().int().positive("Quantity must be >= 1"),
  unitPrice: z.number().nonnegative("Unit price must be >= 0"),
});

export const invoiceCreateSchema = z.object({
  businessId: idSchema,
  clientId: idSchema,
  dueDate: z.string().refine((s) => !isNaN(new Date(s).getTime()), "Invalid dueDate"),
  notes: z.string().optional().nullable(),
  items: z.array(invoiceItemInputSchema).min(1, "At least one line item is required"),
});

export const invoicePatchSchema = z.object({
  status: z.enum(["DRAFT", "PENDING", "PAID", "OVERDUE", "VOID"]).optional(),
  dueDate: z.string().optional().refine((s) => !s || !isNaN(new Date(s).getTime()), "Invalid dueDate"),
  notes: z.string().optional().nullable(),
});

/**
 * Payments
 */
export const paymentCreateSchema = z.object({
  businessId: idSchema,
  invoiceId: idSchema.optional().nullable(),
  provider: z.enum(["STRIPE", "RAZORPAY", "MANUAL"]).default("MANUAL"),
  status: z.enum(["PENDING", "SUCCEEDED", "FAILED", "REFUNDED"]).default("SUCCEEDED"),
  amount: z.coerce.number().positive("Amount must be > 0"),
  currency: currencySchema.optional(),
  providerRef: z.string().optional().nullable(),
});

/**
 * Expenses
 */
export const expenseCreateSchema = z.object({
  businessId: idSchema,
  vendor: z.string().min(2, "Vendor is required"),
  category: z.string().min(2, "Category is required"),
  amount: z.coerce.number().positive("Amount must be > 0"),
  status: z.enum(["PAID", "PENDING", "OVERDUE"]).default("PAID"),
  expenseDate: dateOnlySchema,
  receiptUrl: z.string().url().optional().or(z.literal("")).nullable(),
  notes: z.string().optional().or(z.literal("")).nullable(),
});

/**
 * Tax Rules
 */
export const taxRulePatchSchema = z.object({
  businessId: idSchema,
  ruleId: idSchema,
  rate: z.coerce.number().min(0).max(100),
  active: z.coerce.boolean().optional(),
  name: z.string().optional(),
});

/**
 * Recovery
 */
export const recoverySendSchema = z.object({
  businessId: idSchema,
  invoiceId: idSchema,
});

/**
 * Convenience helper: parse JSON body safely
 */
export async function parseJson<T extends z.ZodTypeAny>(req: Request, schema: T): Promise<z.infer<T>> {
  const body = await req.json().catch(() => null);
  return schema.parse(body);
}