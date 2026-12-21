import type { InterviewDTO } from '@/lib/validators/interview';

type Compensation = Pick<
  InterviewDTO,
  'currency' | 'compensationType' | 'compensationLower' | 'compensationUpper'
>;

/** "USD 5,500 – 7,000" in the order and format of the locale. Null when it isn't set. */
export function formatCompensation(
  {
    currency,
    compensationType,
    compensationLower,
    compensationUpper,
  }: Compensation,
  locale: string,
): string | null {
  const amounts = [compensationLower, compensationUpper].filter(
    (amount): amount is number => Boolean(amount),
  );
  if (amounts.length === 0) return null;

  const formatter = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
  });
  const range = [...new Set(amounts.map((amount) => formatter.format(amount)))];
  const suffix = compensationType === 'hourly' ? ' / h' : '';

  return `${currency} ${range.join(' – ')}${suffix}`;
}
