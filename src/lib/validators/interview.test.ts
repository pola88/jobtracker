/** @jest-environment node */
import { CompensationType, InterviewStatus } from '@prisma/client';

import { buildInterviewRecord } from '@/test-utils/prisma-fixtures';

import {
  INTERVIEW_SORTABLE_FIELDS,
  STATUS_GROUPS,
  interviewFormSchema,
  interviewListQuerySchema,
  mapInterviewToDTO,
} from './interview';

const buildForm = (overrides: Record<string, unknown> = {}) => ({
  company: 'Acme',
  position: 'Engineer',
  recruiter: 'Jane',
  date: '2024-03-01',
  compensationType: CompensationType.fixed,
  compensationLower: 50000,
  compensationUpper: 70000,
  currency: 'USD',
  status: InterviewStatus.applied,
  link: 'https://acme.example.com/jobs/1',
  ...overrides,
});

describe('interviewFormSchema', () => {
  it('accepts a valid interview', () => {
    expect(interviewFormSchema.safeParse(buildForm()).success).toBe(true);
  });

  it('rejects a company shorter than 2 characters', () => {
    const result = interviewFormSchema.safeParse(buildForm({ company: 'A' }));

    expect(result.error?.issues[0]).toMatchObject({
      path: ['company'],
      message: 'validation.company_required',
    });
  });

  it('coerces the date into a Date', () => {
    expect(interviewFormSchema.parse(buildForm()).date).toBeInstanceOf(Date);
  });

  it('asks for the date when it is missing', () => {
    const result = interviewFormSchema.safeParse(
      buildForm({ date: undefined }),
    );

    expect(result.error?.issues[0].message).toBe('validation.date_required');
  });

  it('rejects an unparseable date', () => {
    expect(
      interviewFormSchema.safeParse(buildForm({ date: 'nope' })).success,
    ).toBe(false);
  });

  it.each(['EUR', 'ARS', 'GBP', 'USD'])('accepts currency %s', (currency) => {
    expect(interviewFormSchema.safeParse(buildForm({ currency })).success).toBe(
      true,
    );
  });

  it('rejects an unsupported currency', () => {
    expect(
      interviewFormSchema.safeParse(buildForm({ currency: 'JPY' })).success,
    ).toBe(false);
  });

  it('rejects an unknown status with a custom message', () => {
    const result = interviewFormSchema.safeParse(buildForm({ status: 'x' }));

    expect(result.error?.issues[0].message).toBe('validation.status_required');
  });

  it('rejects an unknown compensation type', () => {
    expect(
      interviewFormSchema.safeParse(buildForm({ compensationType: 'yearly' }))
        .success,
    ).toBe(false);
  });

  describe('recruiter', () => {
    it('trims surrounding whitespace', () => {
      expect(
        interviewFormSchema.parse(buildForm({ recruiter: '  Jane  ' }))
          .recruiter,
      ).toBe('Jane');
    });

    it.each([undefined, null, '', '   '])('turns %p into null', (recruiter) => {
      expect(
        interviewFormSchema.parse(buildForm({ recruiter })).recruiter,
      ).toBe(null);
    });
  });

  describe('compensation', () => {
    it.each([
      ['a numeric string', '1500.5', 1500.5],
      ['a number', 1500, 1500],
    ])('coerces %s to a number', (_label, input, expected) => {
      expect(
        interviewFormSchema.parse(buildForm({ compensationLower: input }))
          .compensationLower,
      ).toBe(expected);
    });

    it.each([
      ['zero', 0],
      ['an empty string', ''],
      ['null', null],
      ['undefined', undefined],
    ])('turns %s into undefined', (_label, input) => {
      const result = interviewFormSchema.parse(
        buildForm({ compensationLower: input, compensationUpper: input }),
      );

      expect(result.compensationLower).toBeUndefined();
      expect(result.compensationUpper).toBeUndefined();
    });

    it('rejects a non-numeric string', () => {
      expect(
        interviewFormSchema.safeParse(buildForm({ compensationUpper: 'abc' }))
          .success,
      ).toBe(false);
    });
  });

  describe('link', () => {
    it.each([
      'https://example.com',
      'http://example.com/path?q=1',
      undefined,
      null,
    ])('accepts %p', (link) => {
      expect(interviewFormSchema.safeParse(buildForm({ link })).success).toBe(
        true,
      );
    });

    it.each([
      'javascript:alert(1)',
      'ftp://example.com',
      'data:text/html,<script>alert(1)</script>',
      'example.com',
    ])('rejects %p', (link) => {
      expect(interviewFormSchema.safeParse(buildForm({ link })).success).toBe(
        false,
      );
    });

    it('turns an empty link into null', () => {
      expect(
        interviewFormSchema.parse(buildForm({ link: '' })).link,
      ).toBeNull();
    });
  });

  it('strips id and timestamps from the output', () => {
    const result = interviewFormSchema.parse(
      buildForm({ id: 'x', createdAt: new Date(), updatedAt: new Date() }),
    );

    expect(result).not.toHaveProperty('id');
    expect(result).not.toHaveProperty('createdAt');
    expect(result).not.toHaveProperty('updatedAt');
  });
});

describe('interviewListQuerySchema', () => {
  it.each(INTERVIEW_SORTABLE_FIELDS)('allows sorting by %s', (field) => {
    expect(
      interviewListQuerySchema.safeParse({ sortBy: { [field]: 'asc' } })
        .success,
    ).toBe(true);
  });

  it.each(['userId', 'recruiter', 'link'])('rejects sorting by %s', (field) => {
    expect(
      interviewListQuerySchema.safeParse({ sortBy: { [field]: 'asc' } })
        .success,
    ).toBe(false);
  });
});

describe('mapInterviewToDTO', () => {
  it('omits userId', () => {
    expect(mapInterviewToDTO(buildInterviewRecord())).not.toHaveProperty(
      'userId',
    );
  });

  it('maps the record to the DTO shape', () => {
    const record = buildInterviewRecord();

    expect(mapInterviewToDTO(record)).toEqual({
      id: record.id,
      company: 'Acme',
      position: 'Engineer',
      recruiter: 'Jane',
      recruiterRole: null,
      source: null,
      date: new Date('2024-03-01T15:00:00.000Z'),
      link: 'https://acme.example.com/jobs/1',
      compensationType: CompensationType.fixed,
      compensationLower: 50000.5,
      compensationUpper: 70000,
      currency: 'USD',
      status: InterviewStatus.active,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  });

  it('converts Decimal compensation to plain numbers', () => {
    const dto = mapInterviewToDTO(buildInterviewRecord());

    expect(typeof dto.compensationLower).toBe('number');
    expect(typeof dto.compensationUpper).toBe('number');
  });

  it('returns new Date instances rather than the record references', () => {
    const record = buildInterviewRecord();
    const dto = mapInterviewToDTO(record);

    expect(dto.date).not.toBe(record.date);
    expect(dto.createdAt).not.toBe(record.createdAt);
  });

  it.each([
    ['null', null],
    ['an unsupported code', 'JPY'],
  ])('falls back to USD when currency is %s', (_label, currency) => {
    expect(mapInterviewToDTO(buildInterviewRecord({ currency })).currency).toBe(
      'USD',
    );
  });

  it('keeps a supported currency', () => {
    expect(
      mapInterviewToDTO(buildInterviewRecord({ currency: 'EUR' })).currency,
    ).toBe('EUR');
  });

  it('maps null compensation to undefined', () => {
    const dto = mapInterviewToDTO(
      buildInterviewRecord({
        compensationLower: null,
        compensationUpper: null,
      }),
    );

    expect(dto.compensationLower).toBeUndefined();
    expect(dto.compensationUpper).toBeUndefined();
  });
});

describe('STATUS_GROUPS', () => {
  it('has every status in exactly one group', () => {
    expect(Object.values(STATUS_GROUPS).flat().sort()).toEqual(
      Object.values(InterviewStatus).sort(),
    );
  });
});
