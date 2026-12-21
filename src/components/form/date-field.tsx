'use client';

import { CalendarIcon } from 'lucide-react';
import { enUS, es } from 'react-day-picker/locale';

import { format } from 'date-fns';
import { type Locale, useLocale, useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

import { DateFieldProps } from './types';

const CALENDAR_LOCALES: Record<Locale, typeof enUS> = { en: enUS, es };

export function DateField({
  id,
  value,
  onChange,
  disabled,
  className,
  'aria-describedby': describedBy,
  'aria-invalid': isInvalid,
}: DateFieldProps) {
  const t = useTranslations('common');
  const locale = CALENDAR_LOCALES[useLocale()];

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type='button'
          variant='outline'
          disabled={disabled}
          data-empty={!value}
          aria-describedby={describedBy}
          aria-invalid={isInvalid}
          className={cn(
            'data-[empty=true]:text-muted-foreground w-full justify-between text-left font-normal',
            className,
          )}
        >
          <span className='truncate'>
            {value ? format(value, 'PPP', { locale }) : t('pick_date')}
          </span>
          <CalendarIcon />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-auto p-0' align='start'>
        <Calendar
          mode='single'
          locale={locale}
          selected={value ?? undefined}
          onSelect={onChange}
          defaultMonth={value ?? undefined}
        />
      </PopoverContent>
    </Popover>
  );
}
