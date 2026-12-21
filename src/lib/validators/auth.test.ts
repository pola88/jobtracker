/** @jest-environment node */
import { loginSchema, registerSchema } from './auth';

describe('registerSchema', () => {
  it('accepts a valid email and strong password', () => {
    expect(
      registerSchema.safeParse({
        email: 'user@example.com',
        password: 'Password1',
      }).success,
    ).toBe(true);
  });

  it.each([
    ['shorter than 8 characters', 'Pass1', 'validation.password_too_short'],
    [
      'missing an uppercase letter',
      'password1',
      'validation.password_uppercase_missing',
    ],
    ['missing a number', 'Password', 'validation.password_number_missing'],
  ])('rejects a password %s', (_label, password, message) => {
    const result = registerSchema.safeParse({
      email: 'user@example.com',
      password,
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.message)).toContain(
      message,
    );
  });

  it('accepts a password of exactly 8 characters', () => {
    expect(
      registerSchema.safeParse({ email: 'a@b.co', password: 'Abcdefg1' })
        .success,
    ).toBe(true);
  });

  it.each(['', 'not-an-email', 'user@'])('rejects email "%s"', (email) => {
    const result = registerSchema.safeParse({ email, password: 'Password1' });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({
      path: ['email'],
      message: 'validation.email_invalid',
    });
  });
});

describe('loginSchema', () => {
  it('accepts any non-empty password', () => {
    expect(
      loginSchema.safeParse({ email: 'user@example.com', password: 'x' })
        .success,
    ).toBe(true);
  });

  it('rejects an empty password', () => {
    const result = loginSchema.safeParse({
      email: 'user@example.com',
      password: '',
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({
      path: ['password'],
      message: 'validation.password_required',
    });
  });

  it('rejects an invalid email', () => {
    expect(
      loginSchema.safeParse({ email: 'nope', password: 'x' }).success,
    ).toBe(false);
  });
});
