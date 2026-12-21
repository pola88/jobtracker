import { fireEvent, screen } from '@testing-library/react';
import { useState } from 'react';

import userEvent from '@testing-library/user-event';

import { renderWithIntl } from '@/test-utils/render';

import { DateTimeField } from './date-time-field';

const MARCH_5 = new Date(2024, 2, 5, 14, 30);

const renderField = (initialValue: Date | null, locale: 'en' | 'es' = 'en') => {
  const onChange = jest.fn();
  const Harness = () => {
    const [value, setValue] = useState(initialValue);
    return (
      <DateTimeField
        value={value}
        onChange={(newValue) => {
          onChange(newValue);
          setValue(newValue);
        }}
      />
    );
  };
  renderWithIntl(<Harness />, locale);

  const pickDay = async (day: RegExp) => {
    const user = userEvent.setup();
    await user.click(screen.getByRole('button'));
    await user.click(screen.getByRole('button', { name: day }));
  };
  const changeTime = (value: string) =>
    fireEvent.change(getTimeInput(), { target: { value } });

  return { onChange, pickDay, changeTime };
};

const getTimeInput = () => screen.getByLabelText(/^(Time|Hora)$/);

describe('DateTimeField', () => {
  it('shows the current day and time', () => {
    renderField(MARCH_5);

    expect(screen.getByText('March 5th, 2024')).toBeVisible();
    expect(getTimeInput()).toHaveValue('14:30');
  });

  it('keeps the time when the day changes', async () => {
    const { onChange, pickDay } = renderField(MARCH_5);

    await pickDay(/March 20th, 2024/);

    expect(onChange).toHaveBeenCalledWith(new Date(2024, 2, 20, 14, 30));
    expect(getTimeInput()).toHaveValue('14:30');
  });

  it('keeps the day when the time changes', () => {
    const { onChange, changeTime } = renderField(MARCH_5);

    changeTime('00:15');

    expect(onChange).toHaveBeenCalledWith(new Date(2024, 2, 5, 0, 15));
    expect(screen.getByText('March 5th, 2024')).toBeVisible();
  });

  it('keeps the current time when the time is cleared', () => {
    const { onChange, changeTime } = renderField(MARCH_5);

    changeTime('');

    expect(onChange).not.toHaveBeenCalled();
    expect(getTimeInput()).toHaveValue('14:30');
  });

  it('has no time until a day is picked, and then starts at 09:00', async () => {
    jest.useFakeTimers({ now: MARCH_5, advanceTimers: true });
    const { onChange, pickDay } = renderField(null);
    expect(screen.getByText('Pick a date')).toBeVisible();
    expect(getTimeInput()).toBeDisabled();
    expect(getTimeInput()).toHaveValue('');

    await pickDay(/March 20th, 2024/);
    jest.useRealTimers();

    expect(onChange).toHaveBeenCalledWith(new Date(2024, 2, 20, 9, 0));
    expect(getTimeInput()).toBeEnabled();
    expect(getTimeInput()).toHaveValue('09:00');
  });

  it('saves null when the selected day is cleared', async () => {
    const { onChange, pickDay } = renderField(MARCH_5);

    await pickDay(/Tuesday, March 5th, 2024/);

    expect(onChange).toHaveBeenCalledWith(null);
    expect(getTimeInput()).toBeDisabled();
  });

  it('shows the date and the calendar in Spanish', async () => {
    const { onChange, pickDay } = renderField(MARCH_5, 'es');
    expect(screen.getByText('5 de marzo de 2024')).toBeVisible();

    await pickDay(/miércoles, 20 de marzo de 2024/);

    expect(screen.getByText('marzo 2024')).toBeInTheDocument();
    expect(onChange).toHaveBeenCalledWith(new Date(2024, 2, 20, 14, 30));
  });
});
