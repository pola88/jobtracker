import type { User } from '@prisma/client';
import { z } from 'zod';

import { newPasswordSchema } from '@/lib/validators/auth';

const MAX_DAYS = 365;

const daysSchema = z.coerce
  .number({ error: 'validation.number_invalid' })
  .int('validation.days_invalid')
  .min(1, 'validation.days_invalid')
  .max(MAX_DAYS, 'validation.days_invalid');

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .max(80, 'validation.name_too_long')
    .transform((value) => value || null)
    .nullable(),
});

export const trackingSchema = z
  .object({ staleAfterDays: daysSchema, ghostedAfterDays: daysSchema })
  .refine(
    ({ staleAfterDays, ghostedAfterDays }) =>
      ghostedAfterDays >= staleAfterDays,
    { path: ['ghostedAfterDays'], error: 'validation.ghosted_before_stale' },
  );

const currentPasswordSchema = z.string().min(1, 'validation.password_required');

export const changePasswordSchema = z
  .object({
    currentPassword: currentPasswordSchema,
    newPassword: newPasswordSchema,
    repeatedPassword: z.string(),
  })
  .refine(
    ({ newPassword, repeatedPassword }) => newPassword === repeatedPassword,
    { path: ['repeatedPassword'], error: 'validation.passwords_different' },
  );

export const deleteAccountSchema = z.object({
  password: currentPasswordSchema,
});

export type ProfileDTO = z.infer<typeof profileSchema>;
export type TrackingDTO = z.infer<typeof trackingSchema>;
export type ChangePasswordDTO = z.infer<typeof changePasswordSchema>;
export type DeleteAccountDTO = z.infer<typeof deleteAccountSchema>;

export type SettingsDTO = ProfileDTO & TrackingDTO & Pick<User, 'email'>;

export function mapUserToSettingsDTO(user: User): SettingsDTO {
  const { email, name, staleAfterDays, ghostedAfterDays } = user;
  return { email, name, staleAfterDays, ghostedAfterDays };
}
