import { z } from 'zod';

export const registerSchema = z.object({
  email:    z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const loginSchema = z.object({
  email:    z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const shortenSchema = z.object({
  url: z
    .string()
    .url('Please enter a valid URL (include https://)')
    .max(2048, 'URL is too long'),
  customAlias: z
    .string()
    .min(4, 'Alias must be at least 4 characters')
    .max(10, 'Alias must be at most 10 characters')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Alias can only contain letters, numbers, _ and -')
    .optional()
    .or(z.literal('')),
  expiresAt: z.string().datetime().optional().or(z.literal('')),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput    = z.infer<typeof loginSchema>;
export type ShortenInput  = z.infer<typeof shortenSchema>;
