/** @jest-environment node */
import {
  changePasswordSchema,
  profileSchema,
  trackingSchema,
} from './settings';

const getIssue = (result: {
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}) => {
  const issue = result.error?.issues[0];
  return issue && [issue.path[0], issue.message];
};

describe('trackingSchema', () => {
  it('reads the numbers of the form', () => {
    expect(
      trackingSchema.parse({ staleAfterDays: '7', ghostedAfterDays: '7' }),
    ).toEqual({ staleAfterDays: 7, ghostedAfterDays: 7 });
  });

  it.each(['', '0', '-1', '1.5', '366'])('rejects %j days', (days) => {
    const result = trackingSchema.safeParse({
      staleAfterDays: days,
      ghostedAfterDays: '28',
    });
    expect(getIssue(result)).toEqual([
      'staleAfterDays',
      'validation.days_invalid',
    ]);
  });

  it('rejects suggesting ghosted before the application is stale', () => {
    const result = trackingSchema.safeParse({
      staleAfterDays: 14,
      ghostedAfterDays: 13,
    });
    expect(getIssue(result)).toEqual([
      'ghostedAfterDays',
      'validation.ghosted_before_stale',
    ]);
  });
});

describe('profileSchema', () => {
  it.each([
    ['  Ana  ', 'Ana'],
    ['   ', null],
    [null, null],
  ])('turns the name %j into %j', (name, expected) => {
    expect(profileSchema.parse({ name })).toEqual({ name: expected });
  });
});

describe('changePasswordSchema', () => {
  const VALID = {
    currentPassword: 'old',
    newPassword: 'NewPass123',
    repeatedPassword: 'NewPass123',
  };

  it.each([
    [{}, undefined],
    [{ currentPassword: '' }, 'validation.password_required'],
    [
      { newPassword: 'short', repeatedPassword: 'short' },
      'validation.password_too_short',
    ],
    [{ repeatedPassword: 'Other123' }, 'validation.passwords_different'],
  ])('with %j: %s', (values, message) => {
    const result = changePasswordSchema.safeParse({ ...VALID, ...values });
    expect(getIssue(result)?.[1]).toBe(message);
  });
});
