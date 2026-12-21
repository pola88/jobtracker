'use server';

import type { User } from '@prisma/client';
import { updateTag } from 'next/cache';

import {
  clearAuthToken,
  createAuthToken,
  hashPassword,
  persistAuthToken,
  requireCurrentUser,
  verifyPassword,
} from '@/lib/auth';
import { userTag } from '@/lib/cache-tags';
import { rateLimit } from '@/lib/rate-limit';
import {
  deleteUser,
  updateUserPassword,
  updateUserSettings,
} from '@/lib/repository/users';
import type { ActionResponseBase } from '@/lib/types';
import {
  type ChangePasswordDTO,
  type DeleteAccountDTO,
  type ProfileDTO,
  type SettingsDTO,
  type TrackingDTO,
  changePasswordSchema,
  deleteAccountSchema,
  mapUserToSettingsDTO,
  profileSchema,
  trackingSchema,
} from '@/lib/validators/settings';

const PASSWORD_ATTEMPTS_LIMIT = 5;
const PASSWORD_WINDOW_MS = 15 * 60 * 1000;

/** Null when the password is right. An open session isn't enough to guess it. */
const checkPassword = async (
  user: User,
  password: string,
): Promise<ActionResponseBase | null> => {
  const { allowed } = rateLimit({
    key: `password:${user.id}`,
    limit: PASSWORD_ATTEMPTS_LIMIT,
    windowMs: PASSWORD_WINDOW_MS,
  });
  if (!allowed) {
    return { success: false, message: 'generic_errors.too_many_requests' };
  }

  return (await verifyPassword(password, user.passwordHash))
    ? null
    : { success: false, message: 'action_errors.password_incorrect' };
};

export const getSettingsAction = async (): Promise<SettingsDTO> =>
  mapUserToSettingsDTO(await requireCurrentUser());

export async function updateProfileAction(
  formData: ProfileDTO,
): Promise<ActionResponseBase> {
  try {
    const user = await requireCurrentUser();

    const parsed = profileSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, message: 'generic_errors.invalid_data' };
    }

    await updateUserSettings(user.id, parsed.data);

    updateTag(userTag(user.id));
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'generic_errors.update_failed' };
  }
}

export async function updateTrackingAction(
  formData: TrackingDTO,
): Promise<ActionResponseBase> {
  try {
    const user = await requireCurrentUser();

    const parsed = trackingSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, message: 'generic_errors.invalid_data' };
    }

    await updateUserSettings(user.id, parsed.data);

    updateTag(userTag(user.id));
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'generic_errors.update_failed' };
  }
}

export async function changePasswordAction(
  formData: ChangePasswordDTO,
): Promise<ActionResponseBase> {
  try {
    const user = await requireCurrentUser();

    const parsed = changePasswordSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, message: 'generic_errors.invalid_data' };
    }

    const { currentPassword, newPassword } = parsed.data;
    const passwordError = await checkPassword(user, currentPassword);
    if (passwordError) return passwordError;

    const updatedUser = await updateUserPassword(
      user.id,
      await hashPassword(newPassword),
    );

    // The token of this session was revoked with the rest.
    await persistAuthToken(createAuthToken(updatedUser));
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'generic_errors.update_failed' };
  }
}

export async function deleteAccountAction(
  formData: DeleteAccountDTO,
): Promise<ActionResponseBase> {
  try {
    const user = await requireCurrentUser();

    const parsed = deleteAccountSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, message: 'generic_errors.invalid_data' };
    }

    const passwordError = await checkPassword(user, parsed.data.password);
    if (passwordError) return passwordError;

    await deleteUser(user.id);

    await clearAuthToken();
    updateTag(userTag(user.id));
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'action_errors.account_delete_failed' };
  }
}
