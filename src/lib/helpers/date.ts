import { DateTime } from 'luxon';

export const parseDate = (date: Date | string): DateTime => {
  if (typeof date === 'string') {
    return DateTime.fromISO(date);
  }
  return DateTime.fromJSDate(date);
};

/** "Mar 05, 2024" in English; other locales use their own order. */
export const MEDIUM_DATE_FORMAT: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: 'short',
  day: '2-digit',
};

/**
 * `format` is a fixed Luxon pattern, or Intl options when the order of the
 * parts should follow the locale.
 */
export const formatDate = (
  date: Date | string,
  format: string | Intl.DateTimeFormatOptions = 'yyyy LLL dd',
  locale?: string,
): string => {
  const dateTime = parseDate(date).reconfigure({ locale });
  return typeof format === 'string'
    ? dateTime.toFormat(format)
    : dateTime.toLocaleString(format);
};

export function daysFromNow(
  date: Date | string,
  locale?: string,
): string | null {
  return parseDate(date).toRelative({ locale });
}
