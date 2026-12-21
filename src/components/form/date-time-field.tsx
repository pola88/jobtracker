'use client';

import { ChangeEvent } from 'react';

import { useTranslations } from 'next-intl';

import { Input } from '@/components/ui/input';
import { TIME_FORMAT, formatDate, setTimeOfDay } from '@/lib/helpers/date';

import { DateField } from './date-field';
import { DateFieldProps } from './types';

const DEFAULT_TIME = '09:00';

type DateTimeFieldProps = Omit<DateFieldProps, 'onChange' | 'className'> & {
  onChange: (value: Date | null) => void;
};

/** A day and a time that are saved as one date, in the user's time zone. */
export function DateTimeField({ onChange, ...props }: DateTimeFieldProps) {
  const t = useTranslations('common');
  const { value, disabled } = props;
  const time = value ? formatDate(value, TIME_FORMAT) : '';

  const handleDayChange = (day?: Date) =>
    onChange(day ? setTimeOfDay(day, time || DEFAULT_TIME) : null);

  const handleTimeChange = (evt: ChangeEvent<HTMLInputElement>) => {
    const newValue = value && setTimeOfDay(value, evt.target.value);
    // Without a complete time the input goes back to the current one.
    if (newValue) onChange(newValue);
  };

  return (
    <div className='flex flex-wrap gap-2'>
      <DateField
        {...props}
        onChange={handleDayChange}
        className='w-auto min-w-0 flex-1 basis-56'
      />
      <Input
        type='time'
        aria-label={t('time')}
        aria-describedby={props['aria-describedby']}
        aria-invalid={props['aria-invalid']}
        value={time}
        onChange={handleTimeChange}
        disabled={disabled || !value}
        className='w-auto min-w-0 flex-1 basis-28'
      />
    </div>
  );
}
