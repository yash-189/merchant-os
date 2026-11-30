import { z } from "zod";
import { PRODUCT_CATEGORIES } from "./constants";

export const createProductSchema = z.object({
  sku: z.string().trim().min(2, "SKU must be at least 2 characters"),
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  category: z.enum(PRODUCT_CATEGORIES as [string, ...string[]]),
  priceDollars: z
    .number({ error: "Enter a valid price" })
    .positive("Price must be greater than 0"),
  stock: z
    .number({ error: "Enter a valid stock count" })
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be negative"),
});

export type CreateProductFormValues = z.infer<typeof createProductSchema>;
