import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address")
    .transform((value) => value.toLowerCase()),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
  next: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;

export interface DemoAccountOption {
  id: string;
  name: string;
  role: string;
  accessSummary?: string;
  email: string;
  password: string;
}
