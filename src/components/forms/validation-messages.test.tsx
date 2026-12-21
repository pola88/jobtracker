import { screen } from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { useSearchParams } from 'next/navigation';

import { silenceConsoleError } from '@/test-utils/console';
import { mockRouter } from '@/test-utils/navigation';
import { renderWithIntl } from '@/test-utils/render';

import { InterviewForm } from './interview-form';
import { InterviewNoteForm } from './interview-note';
import { InterviewStepForm } from './interview-step';
import { LoginForm } from './login-form';
import { RegisterForm } from './register-form';

jest.mock('next/navigation');

const DEFAULT_INTERVIEW = {
  company: 'Acme',
  date: new Date(2024, 2, 5),
  status: 'applied',
  compensationType: 'fixed',
  currency: 'USD',
  recruiter: null,
} as const;

const renderInterviewForm = (values: object) =>
  renderWithIntl(
    <>
      <InterviewForm
        ref={(form) => {
          submitInterviewForm = () => form?.submit();
        }}
        action={jest.fn()}
        afterSubmit={jest.fn()}
        defaultValues={{ ...DEFAULT_INTERVIEW, ...values } as never}
      />
      <button onClick={() => submitInterviewForm()}>submit</button>
    </>,
    'es',
  );

let submitInterviewForm: () => void = () => undefined;

const submit = async () => {
  const buttons = screen.getAllByRole('button');
  await userEvent.setup().click(buttons[buttons.length - 1]);
};

beforeEach(() => {
  silenceConsoleError();
  mockRouter();
  jest
    .mocked(useSearchParams)
    .mockReturnValue(
      new URLSearchParams() as ReturnType<typeof useSearchParams>,
    );
});

afterEach(() => jest.restoreAllMocks());

describe('form errors in Spanish', () => {
  it('translates the login errors', async () => {
    renderWithIntl(<LoginForm />, 'es');
    await submit();

    expect(await screen.findByText('Email inválido')).toBeVisible();
    expect(screen.getByText('La contraseña es obligatoria')).toBeVisible();
  });

  it.each([
    ['Pass1', 'La contraseña debe tener al menos 8 caracteres'],
    ['password1', 'Debe incluir una mayúscula'],
    ['Password', 'Debe incluir un número'],
  ])('translates the error of the password %s', async (password, expected) => {
    renderWithIntl(<RegisterForm />, 'es');
    await userEvent
      .setup()
      .type(screen.getByPlaceholderText('Contraseña'), password);
    await submit();

    expect(await screen.findByText(expected)).toBeVisible();
  });

  it.each([
    [{ company: '' }, 'La empresa es obligatoria'],
    [{ date: undefined }, 'La fecha es obligatoria'],
    [
      { link: 'javascript:alert(1)' },
      'Debe ser un enlace que empiece con http:// o https://',
    ],
    [{ compensationLower: 'abc' }, 'Debe ser un número'],
    [{ compensationType: 'other' }, 'Opción inválida'],
    [{ currency: 'other' }, 'Opción inválida'],
  ])('translates the errors of an interview with %j', async (values, error) => {
    renderInterviewForm(values);
    await submit();

    expect(await screen.findByText(error)).toBeVisible();
  });

  it('translates the errors of a note', async () => {
    renderWithIntl(
      <InterviewNoteForm action={jest.fn()} onCancel={jest.fn()} />,
      'es',
    );
    await submit();

    expect(
      await screen.findByText('La nota debe tener al menos 3 caracteres'),
    ).toBeVisible();
  });

  it('translates the errors of a step', async () => {
    renderWithIntl(
      <InterviewStepForm
        action={jest.fn()}
        onCancel={jest.fn()}
        defaultValues={{
          type: 'interview',
          title: '',
          status: 'other' as never,
          scheduledAt: null,
          notes: '',
        }}
      />,
      'es',
    );
    await submit();

    expect(await screen.findByText('El título es obligatorio')).toBeVisible();
    expect(screen.getByText('El estado no es válido')).toBeVisible();
  });
});
