import { screen, waitFor } from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { z } from 'zod';

import { silenceConsoleError } from '@/test-utils/console';
import { renderWithIntl } from '@/test-utils/render';

import Form from './form';
import { FormField } from './types';

jest.mock('sonner', () => ({ toast: { success: jest.fn() } }));

type Values = { content: string };

const FIELDS: FormField<Values>[] = [{ name: 'content', type: 'textarea' }];

const renderForm = (
  onSubmit: jest.Mock,
  { schema = z.object({ content: z.string() }), fields = FIELDS } = {},
) => {
  const afterSubmit = jest.fn();
  renderWithIntl(
    <Form<Values>
      basei18nkey='interview-notes.form'
      defaultValues={{ content: '' }}
      schema={schema}
      fields={fields}
      onSubmit={onSubmit}
      afterSubmit={afterSubmit}
      onCancel={jest.fn()}
    />,
    'es',
  );
  return afterSubmit;
};

const getSubmitButton = () =>
  screen.getByRole('button', { name: 'Agregar nota' });

const submit = () => userEvent.setup().click(getSubmitButton());

beforeEach(() => silenceConsoleError());
afterEach(() => jest.restoreAllMocks());

describe('Form', () => {
  it('reports a success once, with a translated toast', async () => {
    const afterSubmit = renderForm(
      jest.fn().mockResolvedValue({ success: true }),
    );

    await submit();

    await waitFor(() => expect(afterSubmit).toHaveBeenCalledTimes(1));
    expect(afterSubmit).toHaveBeenCalledWith(true);
    expect(toast.success).toHaveBeenCalledWith(
      'Guardado correctamente',
      expect.anything(),
    );
  });

  it('stops loading and shows an error when onSubmit is rejected', async () => {
    let rejectSubmit: (error: Error) => void = () => undefined;
    const afterSubmit = renderForm(
      jest.fn().mockReturnValue(
        new Promise((_resolve, reject) => {
          rejectSubmit = reject;
        }),
      ),
    );

    await submit();
    expect(getSubmitButton()).toBeDisabled();
    rejectSubmit(new Error('offline'));

    expect(
      await screen.findByText(
        'No se pudo guardar el cambio. Intente nuevamente.',
      ),
    ).toBeVisible();
    expect(getSubmitButton()).toBeEnabled();
    expect(afterSubmit).toHaveBeenCalledTimes(1);
    expect(afterSubmit).toHaveBeenCalledWith(false);
    expect(toast.success).not.toHaveBeenCalled();
  });

  it.each([
    [
      'a translation key',
      'action_errors.note_save_failed',
      'No se pudo guardar la nota',
    ],
    [
      'a text of the API',
      'Demasiados intentos. Intente más tarde.',
      'Demasiados intentos. Intente más tarde.',
    ],
    ['nothing', undefined, 'Algo salió mal. Intente nuevamente.'],
  ])(
    'shows a translated reason when the message is %s',
    async (_label, message, expected) => {
      renderForm(jest.fn().mockResolvedValue({ success: false, message }));

      await submit();

      expect(await screen.findByText(expected)).toBeVisible();
    },
  );

  it.each([
    ['a default zod message', undefined],
    ['a missing translation', 'validation.missing_key'],
  ])('shows a generic field error instead of %s', async (_label, error) => {
    const onSubmit = jest.fn();
    renderForm(onSubmit, {
      schema: z.object({ content: z.string().min(1, error) }),
    });

    await submit();

    expect(await screen.findByText('Datos inválidos')).toBeVisible();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('does not change the field configuration', () => {
    const fields = [
      Object.freeze({
        name: 'row',
        type: 'group' as const,
        fields: [Object.freeze({ ...FIELDS[0] })],
      }),
    ] as FormField<Values>[];

    expect(() => renderForm(jest.fn(), { fields })).not.toThrow();
    expect(screen.getByRole('textbox')).toBeVisible();
  });

  it('translates the cancel button', () => {
    renderForm(jest.fn());

    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeVisible();
  });
});
