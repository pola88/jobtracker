import { screen, waitFor } from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { useSearchParams } from 'next/navigation';

import { loginAction } from '@/actions/login';
import { registerAction } from '@/actions/register';
import { mockRouter } from '@/test-utils/navigation';
import { renderWithIntl } from '@/test-utils/render';

import { LoginForm } from './login-form';
import { RegisterForm } from './register-form';

jest.mock('next/navigation');
jest.mock('@/actions/login', () => ({ loginAction: jest.fn() }));
jest.mock('@/actions/register', () => ({ registerAction: jest.fn() }));

const setRedirectTo = (redirectTo?: string) =>
  jest
    .mocked(useSearchParams)
    .mockReturnValue(
      new URLSearchParams(redirectTo && { redirectTo }) as ReturnType<
        typeof useSearchParams
      >,
    );

const submitCredentials = async () => {
  const user = userEvent.setup();
  await user.type(
    screen.getByPlaceholderText('Correo electrónico'),
    'user@example.com',
  );
  await user.type(screen.getByPlaceholderText('Contraseña'), 'Password1');
  await user.click(screen.getByRole('button'));
};

describe('LoginForm', () => {
  it.each([
    ['the default page without redirectTo', undefined, '/es/interviews'],
    ['the page the proxy asked for', '/es/interviews/1', '/es/interviews/1'],
    ['the default page', 'https://evil.example', '/es/interviews'],
    ['the default page', '//evil.example', '/es/interviews'],
    ['the default page', 'javascript:alert(1)', '/es/interviews'],
  ])('goes to %s (%s)', async (_label, redirectTo, expected) => {
    const router = mockRouter();
    setRedirectTo(redirectTo);
    jest.mocked(loginAction).mockResolvedValue({ success: true });
    renderWithIntl(<LoginForm />, 'es');

    await submitCredentials();

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith(expected));
  });

  it('stays on the page and shows the message of the endpoint when it fails', async () => {
    const router = mockRouter();
    setRedirectTo();
    jest
      .mocked(loginAction)
      .mockResolvedValue({ success: false, message: 'Credenciales inválidas' });
    renderWithIntl(<LoginForm />, 'es');

    await submitCredentials();

    expect(await screen.findByText('Credenciales inválidas')).toBeVisible();
    expect(router.replace).not.toHaveBeenCalled();
  });
});

describe('RegisterForm', () => {
  it('keeps the active locale after signing up', async () => {
    const router = mockRouter();
    jest.mocked(registerAction).mockResolvedValue({ success: true });
    renderWithIntl(<RegisterForm />, 'es');

    await submitCredentials();

    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith('/es/interviews'),
    );
  });
});
