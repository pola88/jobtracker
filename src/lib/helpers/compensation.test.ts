/** @jest-environment node */
import { CompensationType, type Interview } from '@prisma/client';

import { formatCompensation } from './compensation';

const buildInterview = (overrides: Partial<Interview> = {}) =>
  ({
    currency: 'USD',
    compensationLower: null,
    compensationUpper: null,
    compensationType: CompensationType.fixed,
    ...overrides,
  }) as unknown as Interview;

const normalize = (value: string) => value.replace(/\s/g, ' ');

describe('formatCompensation', () => {
  it('returns "Sin definir" when lower compensation is missing', () => {
    expect(formatCompensation(buildInterview())).toBe('Sin definir');
  });

  it('formats a single amount', () => {
    const result = formatCompensation(
      buildInterview({ compensationLower: 50000 as never }),
    );
    expect(normalize(result)).toMatch(/50\.000/);
    expect(result).not.toContain(' - ');
  });

  it('formats a range when upper compensation is present', () => {
    const result = formatCompensation(
      buildInterview({
        compensationLower: 50000 as never,
        compensationUpper: 70000 as never,
      }),
    );
    expect(normalize(result)).toMatch(/50\.000 - .*70\.000/);
  });

  it('appends "/h" for hourly compensation', () => {
    const result = formatCompensation(
      buildInterview({
        compensationLower: 40 as never,
        compensationType: CompensationType.hourly,
      }),
    );
    expect(result.endsWith('/h')).toBe(true);
  });

  it('returns "Sin definir" when lower compensation is zero', () => {
    expect(
      formatCompensation(
        buildInterview({
          compensationLower: 0 as never,
          compensationUpper: 70000 as never,
        }),
      ),
    ).toBe('Sin definir');
  });

  it('formats with USD when currency is null', () => {
    const withNull = formatCompensation(
      buildInterview({ currency: null, compensationLower: 1000 as never }),
    );
    const withUsd = formatCompensation(
      buildInterview({ currency: 'USD', compensationLower: 1000 as never }),
    );
    expect(withNull).toBe(withUsd);
  });

  it('formats with the interview currency', () => {
    const eur = formatCompensation(
      buildInterview({ currency: 'EUR', compensationLower: 1000 as never }),
    );
    const usd = formatCompensation(
      buildInterview({ currency: 'USD', compensationLower: 1000 as never }),
    );
    expect(eur).not.toBe(usd);
    expect(normalize(eur)).toMatch(/1\.000/);
  });
});
