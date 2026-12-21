import { screen } from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import {
  type InterviewDTO,
  mapInterviewToDTO,
} from '@/lib/validators/interview';
import { buildInterviewRecord } from '@/test-utils/prisma-fixtures';
import { renderWithIntl } from '@/test-utils/render';

import { InterviewForm } from './interview-form';

const INTERVIEW = mapInterviewToDTO(buildInterviewRecord());

const renderForm = (locale?: 'en' | 'es', interview?: InterviewDTO) => {
  const action = jest.fn().mockResolvedValue({ success: true });
  renderWithIntl(
    <>
      <InterviewForm
        id='form'
        action={action}
        interview={interview}
        afterSubmit={jest.fn()}
      />
      <button form='form'>submit</button>
    </>,
    locale,
  );
  return { action, submit: () => userEvent.click(screen.getByText('submit')) };
};

const openDetails = (label = 'More details (optional)') =>
  userEvent.click(screen.getByText(label));

describe('creating an application', () => {
  afterEach(() => jest.useRealTimers());

  it("starts with today's date, even if the page was loaded another day", () => {
    jest.useFakeTimers().setSystemTime(new Date(2030, 0, 5, 12));
    renderForm();

    expect(screen.getByText('January 5th, 2030')).toBeInTheDocument();
  });

  it('only needs the company, and saves it as applied', async () => {
    const { action, submit } = renderForm();
    expect(screen.getByLabelText('Min')).not.toBeVisible();

    await userEvent.type(screen.getByLabelText('Company*'), 'Acme');
    await submit();

    expect(action).toHaveBeenCalledWith(
      expect.objectContaining({
        company: 'Acme',
        status: 'applied',
        position: null,
        recruiterRole: null,
        source: null,
      }),
    );
  });

  it('can be saved for later, without an application date', async () => {
    const { action, submit } = renderForm();
    await userEvent.type(screen.getByLabelText('Company*'), 'Acme');
    await openDetails();
    expect(screen.getByLabelText('Application date*')).toBeVisible();

    await userEvent.click(
      screen.getByRole('radio', { name: 'Save it for later' }),
    );
    expect(
      screen.queryByLabelText('Application date*'),
    ).not.toBeInTheDocument();
    await submit();

    expect(action).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'saved' }),
    );
  });

  it('opens the optional details when one of them has an error', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const { action, submit } = renderForm();
    await userEvent.type(screen.getByLabelText('Company*'), 'Acme');
    await openDetails();
    await userEvent.type(screen.getByLabelText('Min'), 'abc');
    await openDetails();
    expect(screen.getByLabelText('Min')).not.toBeVisible();

    await submit();

    expect(screen.getByText('Must be a number')).toBeVisible();
    expect(action).not.toHaveBeenCalled();
    jest.restoreAllMocks();
  });

  it('has no missing translations', () => {
    const consoleError = jest.spyOn(console, 'error');
    renderForm('es');

    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});

describe('editing an application', () => {
  it('shows its values, and leaves the status out', async () => {
    const { action, submit } = renderForm('en', {
      ...INTERVIEW,
      source: 'LinkedIn',
    });

    expect(screen.getByLabelText('Company*')).toHaveValue('Acme');
    expect(screen.getByLabelText('Source')).toHaveValue('LinkedIn');
    expect(screen.getByLabelText('Min')).toHaveValue('50000.5');
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();

    await userEvent.clear(screen.getByLabelText('Min'));
    await submit();
    expect(action).toHaveBeenCalledWith(
      expect.objectContaining({
        compensationLower: undefined,
        date: INTERVIEW.date,
      }),
    );
  });
});
