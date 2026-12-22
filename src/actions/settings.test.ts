/** @jest-environment node */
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
import * as usersRepository from '@/lib/repository/users';
import { getInvalidatedTags } from '@/test-utils/cache';
import { silenceConsoleError } from '@/test-utils/console';
import { expectModuleNotCalled } from '@/test-utils/mocks';
import { buildUserRecord } from '@/test-utils/prisma-fixtures';

import {
  changePasswordAction,
  deleteAccountAction,
  getSettingsAction,
  updateProfileAction,
  updateTrackingAction,
} from './settings';

jest.mock('next/cache', () => ({ updateTag: jest.fn() }));
jest.mock('@/lib/rate-limit', () => ({ rateLimit: jest.fn() }));
jest.mock('@/lib/auth', () => ({
  clearAuthToken: jest.fn(),
  createAuthToken: jest.fn(),
  hashPassword: jest.fn(),
  persistAuthToken: jest.fn(),
  requireCurrentUser: jest.fn(),
  verifyPassword: jest.fn(),
}));
jest.mock('@/lib/repository/users', () => ({
  deleteUser: jest.fn(),
  updateUserPassword: jest.fn(),
  updateUserSettings: jest.fn(),
}));

const repository = jest.mocked(usersRepository);
const OWNER = buildUserRecord({ id: 'owner-id' });
const NEW_PASSWORD = {
  currentPassword: 'OldPass123',
  newPassword: 'NewPass123',
  repeatedPassword: 'NewPass123',
};

beforeEach(() => {
  jest.resetAllMocks();
  jest.mocked(requireCurrentUser).mockResolvedValue(OWNER);
  jest.mocked(rateLimit).mockReturnValue({
    allowed: true,
    retryAfterSeconds: 0,
  });
  jest
    .mocked(verifyPassword)
    .mockImplementation(async (password) => password === 'OldPass123');
  jest.mocked(hashPassword).mockImplementation(async (text) => `hash:${text}`);
  jest.mocked(createAuthToken).mockReturnValue('new-token');
});
afterEach(() => jest.restoreAllMocks());

it('never sends the password hash or the id to the client', async () => {
  await expect(getSettingsAction()).resolves.toEqual({
    email: OWNER.email,
    name: null,
    staleAfterDays: 14,
    ghostedAfterDays: 28,
  });
});

describe('updating the settings', () => {
  it('saves only the parsed fields of the signed-in user', async () => {
    const forged = { name: ' Ana ', email: 'other@example.com', id: 'other' };
    await expect(updateProfileAction(forged)).resolves.toEqual({
      success: true,
    });
    await updateTrackingAction({ staleAfterDays: 7, ghostedAfterDays: 21 });

    expect(repository.updateUserSettings.mock.calls).toEqual([
      ['owner-id', { name: 'Ana' }],
      ['owner-id', { staleAfterDays: 7, ghostedAfterDays: 21 }],
    ]);
    expect(getInvalidatedTags()).toContain(userTag('owner-id'));
  });

  it('rejects invalid days', async () => {
    await expect(
      updateTrackingAction({ staleAfterDays: 0, ghostedAfterDays: 21 }),
    ).resolves.toEqual({
      success: false,
      message: 'generic_errors.invalid_data',
    });
    expectModuleNotCalled(repository);
  });
});

describe('changePasswordAction', () => {
  it('saves the new hash and keeps this session open', async () => {
    const updatedUser = { ...OWNER, tokenVersion: 1 };
    repository.updateUserPassword.mockResolvedValue(updatedUser);

    await expect(changePasswordAction(NEW_PASSWORD)).resolves.toEqual({
      success: true,
    });

    expect(repository.updateUserPassword).toHaveBeenCalledWith(
      'owner-id',
      'hash:NewPass123',
    );
    expect(createAuthToken).toHaveBeenCalledWith(updatedUser);
    expect(persistAuthToken).toHaveBeenCalledWith('new-token');
  });

  it('rejects a new password that is too weak', async () => {
    await expect(
      changePasswordAction({
        ...NEW_PASSWORD,
        newPassword: 'weak',
        repeatedPassword: 'weak',
      }),
    ).resolves.toMatchObject({ success: false });
    expect(verifyPassword).not.toHaveBeenCalled();
    expectModuleNotCalled(repository);
  });
});

it('deletes the account, its session and its cached data', async () => {
  await expect(
    deleteAccountAction({ password: 'OldPass123' }),
  ).resolves.toEqual({ success: true });

  expect(repository.deleteUser).toHaveBeenCalledWith('owner-id');
  expect(clearAuthToken).toHaveBeenCalled();
  expect(getInvalidatedTags()).toEqual([userTag('owner-id')]);
});

describe.each([
  [
    'changing the password',
    (password: string) =>
      changePasswordAction({ ...NEW_PASSWORD, currentPassword: password }),
  ],
  [
    'deleting the account',
    (password: string) => deleteAccountAction({ password }),
  ],
])('%s', (_name, run) => {
  it('changes nothing with a wrong password', async () => {
    await expect(run('Wrong123')).resolves.toEqual({
      success: false,
      message: 'action_errors.password_incorrect',
    });
    expectModuleNotCalled(repository);
    expect(persistAuthToken).not.toHaveBeenCalled();
    expect(clearAuthToken).not.toHaveBeenCalled();
  });

  it('stops checking passwords after too many attempts', async () => {
    jest.mocked(rateLimit).mockReturnValue({
      allowed: false,
      retryAfterSeconds: 60,
    });

    await expect(run('OldPass123')).resolves.toEqual({
      success: false,
      message: 'generic_errors.too_many_requests',
    });
    expect(verifyPassword).not.toHaveBeenCalled();
    expectModuleNotCalled(repository);
  });

  it('changes nothing without a session', async () => {
    silenceConsoleError();
    jest
      .mocked(requireCurrentUser)
      .mockRejectedValue(new Error('Not authenticated'));

    await expect(run('OldPass123')).resolves.toMatchObject({ success: false });
    expectModuleNotCalled(repository);
  });
});
