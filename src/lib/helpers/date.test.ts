/** @jest-environment node */
import { DateTime, Settings } from 'luxon';

import {
  daysFromNow,
  formatDate,
  formatDayAndTime,
  parseDate,
  setTimeOfDay,
} from './date';

const MEDIUM_DATE_FORMAT: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: 'short',
  day: '2-digit',
};
const NOW = new Date(2024, 5, 15, 12, 0, 0);
let originalLocale: string;

beforeAll(() => {
  originalLocale = Settings.defaultLocale;
  Settings.defaultLocale = 'en-US';
});

afterAll(() => {
  Settings.defaultLocale = originalLocale;
});

beforeEach(() => {
  jest.useFakeTimers().setSystemTime(NOW);
});

afterEach(() => {
  jest.useRealTimers();
});

describe('parseDate', () => {
  it('parses an ISO string into a valid DateTime', () => {
    const result = parseDate('2024-03-05T10:20:00');

    expect(result).toBeInstanceOf(DateTime);
    expect(result.isValid).toBe(true);
    expect(result.toObject()).toMatchObject({
      year: 2024,
      month: 3,
      day: 5,
      hour: 10,
      minute: 20,
    });
  });

  it('wraps a JS Date preserving its instant', () => {
    const date = new Date('2024-03-05T10:20:00.000Z');

    expect(parseDate(date).toMillis()).toBe(date.getTime());
  });

  it('returns an invalid DateTime for a non-ISO string', () => {
    expect(parseDate('not a date').isValid).toBe(false);
  });
});

describe('formatDate', () => {
  it('uses the "yyyy LLL dd" format by default', () => {
    expect(formatDate(new Date(2024, 0, 5))).toBe('2024 Jan 05');
  });

  it('accepts ISO strings', () => {
    expect(formatDate('2024-12-31')).toBe('2024 Dec 31');
  });

  it('applies a custom format', () => {
    expect(formatDate(new Date(2024, 0, 5), 'dd/MM/yyyy')).toBe('05/01/2024');
  });

  it.each([
    ['en', 'Mar 05, 2024'],
    ['es', '05 mar 2024'],
  ])('orders the medium format for the locale "%s"', (locale, expected) => {
    expect(formatDate(new Date(2024, 2, 5), MEDIUM_DATE_FORMAT, locale)).toBe(
      expected,
    );
  });

  it('translates the month of a fixed pattern', () => {
    expect(formatDate(new Date(2024, 0, 5), 'yyyy LLL dd', 'es')).toBe(
      '2024 ene 05',
    );
  });

  it('returns "Invalid DateTime" for an unparseable string', () => {
    expect(formatDate('garbage')).toBe('Invalid DateTime');
  });
});

describe('daysFromNow', () => {
  it('describes a past date relative to now', () => {
    expect(daysFromNow(new Date(2024, 5, 12, 12, 0, 0))).toBe('3 days ago');
  });

  it('describes a future date relative to now', () => {
    expect(daysFromNow(new Date(2024, 5, 17, 12, 0, 0))).toBe('in 2 days');
  });

  it('accepts ISO strings', () => {
    expect(daysFromNow('2024-06-14T12:00:00')).toBe('1 day ago');
  });

  it('uses the given locale', () => {
    expect(daysFromNow(new Date(2024, 5, 12, 12, 0, 0), 'es')).toBe(
      'hace 3 días',
    );
  });

  it('returns null for an invalid date', () => {
    expect(daysFromNow('garbage')).toBeNull();
  });
});

describe('setTimeOfDay', () => {
  it('changes only the time, in the local time zone', () => {
    const day = new Date(2024, 2, 5, 23, 59, 58, 999);

    expect(setTimeOfDay(day, '08:05')).toEqual(new Date(2024, 2, 5, 8, 5));
    expect(day).toEqual(new Date(2024, 2, 5, 23, 59, 58, 999));
  });

  it.each(['', '14', '14:', '25:00', '10:60', '--:--'])(
    'returns null for the time "%s"',
    (time) => {
      expect(setTimeOfDay(new Date(2024, 2, 5), time)).toBeNull();
    },
  );
});

describe('formatDayAndTime', () => {
  beforeEach(() => jest.useFakeTimers({ now: new Date(2024, 2, 5, 23, 30) }));
  afterEach(() => jest.useRealTimers());

  it.each([
    ['today', new Date(2024, 2, 5, 8), 'hoy 08:00'],
    [
      'tomorrow, in less than an hour',
      new Date(2024, 2, 6, 0, 15),
      'mañana 00:15',
    ],
    ['yesterday', new Date(2024, 2, 4, 16), 'ayer 16:00'],
    ['another day', new Date(2024, 2, 7, 11, 30), 'jue, 7 mar 11:30'],
    ['another year', new Date(2023, 2, 7, 11, 30), 'mar, 7 mar 2023 11:30'],
  ])('formats %s', (_case, date, expected) => {
    expect(formatDayAndTime(date, 'es')).toBe(expected);
  });
});
