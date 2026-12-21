import { screen } from '@testing-library/react';

import { silenceConsoleError } from '@/test-utils/console';
import { renderWithIntl } from '@/test-utils/render';

import { InterviewForm } from './interview-form';

describe('InterviewForm', () => {
  // The shared Form looks up an optional label for the group of fields, and
  // next-intl logs that it is missing.
  beforeEach(() => silenceConsoleError());

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it("starts with today's date, even if the page was loaded another day", () => {
    jest.useFakeTimers().setSystemTime(new Date(2030, 0, 5, 12));

    renderWithIntl(
      <InterviewForm action={jest.fn()} afterSubmit={jest.fn()} />,
    );

    expect(screen.getByText('January 5th, 2030')).toBeVisible();
  });

  it('translates the compensation fields', () => {
    renderWithIntl(
      <InterviewForm action={jest.fn()} afterSubmit={jest.fn()} />,
      'es',
    );

    expect(screen.getByLabelText('Mín.')).toBeVisible();
    expect(screen.getByLabelText('Máx.')).toBeVisible();
    expect(screen.getByText('Moneda')).toBeVisible();
  });
});
