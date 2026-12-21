import { screen } from '@testing-library/react';

import { renderWithIntl } from '@/test-utils/render';

import { InterviewForm } from './interview-form';

describe('InterviewForm', () => {
  afterEach(() => jest.useRealTimers());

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

  it('has no missing translations', () => {
    const consoleError = jest.spyOn(console, 'error');

    renderWithIntl(
      <InterviewForm action={jest.fn()} afterSubmit={jest.fn()} />,
    );

    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
