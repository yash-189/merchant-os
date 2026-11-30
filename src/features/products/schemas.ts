import { z } from "zod";
import { PRODUCT_CATEGORIES } from "./constants";

export const productVariantSchema = z.object({
  id: z.string().min(1),
  option: z.string().trim().min(1, "Option is required"),
  sku: z.string().trim().min(2, "Variant SKU is required"),
  priceDollars: z
    .number({ error: "Enter a valid price" })
    .positive("Price must be > 0"),
  stock: z
    .number({ error: "Enter a valid stock count" })
    .int("Whole number")
    .min(0, "Cannot be negative"),
});

export const createProductSchema = z.object({
  sku: z.string().trim().min(2, "SKU must be at least 2 characters"),
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  description: z.string().trim().max(1000, "Max 1000 characters"),
  brand: z.string().trim().min(1, "Brand or vendor is required"),
  category: z.enum(PRODUCT_CATEGORIES as [string, ...string[]]),
  priceDollars: z
    .number({ error: "Enter a valid price" })
    .positive("Price must be greater than 0"),
  compareAtDollars: z
    .number({ error: "Enter a valid amount" })
    .min(0, "Cannot be negative")
    .nullable(),
  costDollars: z
    .number({ error: "Enter a valid cost" })
    .min(0, "Cannot be negative")
    .nullable(),
  taxable: z.boolean(),
  stock: z
    .number({ error: "Enter a valid stock count" })
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be negative"),
  reorderPoint: z
    .number({ error: "Enter a valid threshold" })
    .int("Must be a whole number")
    .min(1, "Must be at least 1"),
  warehouse: z.string().trim().min(2, "Select a warehouse"),
  barcode: z.string().trim(),
  weightGrams: z
    .number({ error: "Enter a valid weight" })
    .int("Must be a whole number")
    .min(0, "Cannot be negative"),
  trackInventory: z.boolean(),
  tags: z.array(z.string()),
  channels: z
    .array(z.enum(["online", "pos", "wholesale"]))
    .min(1, "Select at least one sales channel"),
  variants: z.array(productVariantSchema),
});

export type CreateProductFormValues = z.infer<typeof createProductSchema>;
