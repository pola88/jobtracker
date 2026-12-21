/** @jest-environment node */
import { formatCompensation } from './compensation';

const FIXED = {
  currency: 'USD',
  compensationType: 'fixed',
  compensationLower: undefined,
  compensationUpper: undefined,
} as const;

describe('formatCompensation', () => {
  it.each([
    ['nothing', {}],
    ['zeros', { compensationLower: 0, compensationUpper: 0 }],
  ])('returns null with %s', (_case, amounts) => {
    expect(formatCompensation({ ...FIXED, ...amounts }, 'en')).toBeNull();
  });

  it.each([
    ['en', 'USD 5,500 – 7,000'],
    ['es', 'USD 5500 – 7000'],
  ])('formats a range in %s', (locale, expected) => {
    const range = { compensationLower: 5500, compensationUpper: 7000 };
    expect(formatCompensation({ ...FIXED, ...range }, locale)).toBe(expected);
  });

  it.each([
    ['only the minimum', { compensationLower: 5500 }],
    ['only the maximum', { compensationUpper: 5500 }],
    [
      'the same minimum and maximum',
      { compensationLower: 5500, compensationUpper: 5500 },
    ],
  ])('formats one amount with %s', (_case, amounts) => {
    expect(formatCompensation({ ...FIXED, ...amounts }, 'en')).toBe(
      'USD 5,500',
    );
  });

  it('uses the currency and marks hourly rates', () => {
    expect(
      formatCompensation(
        {
          ...FIXED,
          currency: 'EUR',
          compensationType: 'hourly',
          compensationLower: 40,
        },
        'en',
      ),
    ).toBe('EUR 40 / h');
  });
});
