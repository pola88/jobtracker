import { z } from 'zod';

export const newPasswordSchema = z
  .string()
  .min(8, 'validation.password_too_short')
  .regex(/[A-Z]/, 'validation.password_uppercase_missing')
  .regex(/[0-9]/, 'validation.password_number_missing');

export const registerSchema = z.object({
  email: z.email('validation.email_invalid'),
  password: newPasswordSchema,
});

export type RegisterSchemaDTO = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.email('validation.email_invalid'),
  password: z.string().min(1, 'validation.password_required'),
});

export type LoginSchemaDTO = z.infer<typeof loginSchema>;
