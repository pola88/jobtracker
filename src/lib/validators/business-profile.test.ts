/** @jest-environment node */
import { buildBusinessProfileRecord } from '@/test-utils/prisma-fixtures';

import {
  CLIENT_SORTABLE_FIELDS,
  businessProfileFormSchema,
  businessProfileSchema,
  clientListQuerySchema,
  mapBusinessProfileToDTO,
} from './business-profile';
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from './list-query';

const buildPersonForm = (overrides: Record<string, unknown> = {}) => ({
  firstName: 'Ada',
  lastName: 'Lovelace',
  isOrganization: false,
  addressLine1: '123 Main St',
  city: 'Austin',
  state: 'TX',
  postalCode: '78701',
  country: 'US',
  ...overrides,
});

const buildOrgForm = (overrides: Record<string, unknown> = {}) =>
  buildPersonForm({
    firstName: undefined,
    lastName: undefined,
    companyName: 'Acme Inc',
    isOrganization: true,
    ...overrides,
  });

const issueAt = (input: unknown, path: string) =>
  businessProfileFormSchema
    .safeParse(input)
    .error?.issues.find((issue) => issue.path.join('.') === path);

describe('businessProfileFormSchema', () => {
  it('accepts a valid person profile', () => {
    expect(businessProfileFormSchema.safeParse(buildPersonForm()).success).toBe(
      true,
    );
  });

  it('accepts a valid organization profile without person names', () => {
    expect(businessProfileFormSchema.safeParse(buildOrgForm()).success).toBe(
      true,
    );
  });

  it('defaults isClient to false', () => {
    expect(businessProfileFormSchema.parse(buildPersonForm()).isClient).toBe(
      false,
    );
  });

  describe('organization refinement', () => {
    it.each([undefined, null, '', ' a '])(
      'requires a companyName of at least 2 non-space chars (got %p)',
      (companyName) => {
        expect(
          issueAt(buildOrgForm({ companyName }), 'companyName'),
        ).toMatchObject({ message: 'El nombre de la empresa es obligatorio' });
      },
    );

    it('does not require companyName for a person', () => {
      expect(
        issueAt(buildPersonForm({ companyName: null }), 'companyName'),
      ).toBeUndefined();
    });
  });

  describe('person refinement', () => {
    it.each([undefined, null, '', ' a '])(
      'requires a firstName of at least 2 non-space chars (got %p)',
      (firstName) => {
        expect(
          issueAt(buildPersonForm({ firstName }), 'firstName'),
        ).toMatchObject({
          message: 'El nombre es obligatorio',
        });
      },
    );

    it.each([undefined, null, '', ' a '])(
      'requires a lastName of at least 2 non-space chars (got %p)',
      (lastName) => {
        expect(
          issueAt(buildPersonForm({ lastName }), 'lastName'),
        ).toMatchObject({
          message: 'El apellido es obligatorio',
        });
      },
    );

    it('does not require person names for an organization', () => {
      const result = businessProfileFormSchema.safeParse(
        buildOrgForm({ firstName: null, lastName: '' }),
      );

      expect(result.success).toBe(true);
    });
  });

  it.each([
    ['addressLine1', 'La dirección es obligatoria'],
    ['city', 'La ciudad es obligatoria'],
    ['state', 'El estado es obligatorio'],
    ['postalCode', 'El código postal es obligatorio'],
    ['country', 'El país es obligatorio'],
  ])('requires %s to have at least 2 characters', (field, message) => {
    expect(issueAt(buildPersonForm({ [field]: 'a' }), field)).toMatchObject({
      message,
    });
  });

  describe('email', () => {
    it('keeps a valid email', () => {
      expect(
        businessProfileFormSchema.parse(
          buildPersonForm({ email: 'ada@example.com' }),
        ).email,
      ).toBe('ada@example.com');
    });

    it('transforms an empty string into null', () => {
      expect(
        businessProfileFormSchema.parse(buildPersonForm({ email: '' })).email,
      ).toBeNull();
    });

    it.each([null, undefined])('accepts %p', (email) => {
      expect(
        businessProfileFormSchema.safeParse(buildPersonForm({ email })).success,
      ).toBe(true);
    });

    it('rejects an invalid email', () => {
      expect(
        issueAt(buildPersonForm({ email: 'nope' }), 'email'),
      ).toBeDefined();
    });
  });

  describe('customFields', () => {
    const field = (order: number) => ({
      order,
      name: `Field ${order}`,
      value: 'value',
    });

    it('accepts up to 50 custom fields', () => {
      const customFields = Array.from({ length: 50 }, (_, i) => field(i));

      expect(
        businessProfileFormSchema.parse(buildPersonForm({ customFields }))
          .customFields,
      ).toHaveLength(50);
    });

    it('rejects more than 50 custom fields', () => {
      const customFields = Array.from({ length: 51 }, (_, i) => field(i));

      expect(
        issueAt(buildPersonForm({ customFields }), 'customFields'),
      ).toBeDefined();
    });

    it('transforms null into undefined', () => {
      expect(
        businessProfileFormSchema.parse(buildPersonForm({ customFields: null }))
          .customFields,
      ).toBeUndefined();
    });

    it.each([
      ['name', { order: 0, name: 'x'.repeat(201), value: 'v' }],
      ['value', { order: 0, name: 'n', value: 'x'.repeat(2001) }],
    ])('rejects a custom field with a %s that is too long', (_label, item) => {
      expect(
        businessProfileFormSchema.safeParse(
          buildPersonForm({ customFields: [item] }),
        ).success,
      ).toBe(false);
    });

    it('accepts name of 200 and value of 2000 characters', () => {
      expect(
        businessProfileFormSchema.safeParse(
          buildPersonForm({
            customFields: [
              { order: 0, name: 'x'.repeat(200), value: 'x'.repeat(2000) },
            ],
          }),
        ).success,
      ).toBe(true);
    });
  });

  it('strips id and timestamps from the output', () => {
    const result = businessProfileFormSchema.parse(
      buildPersonForm({
        id: 'x',
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    );

    expect(result).not.toHaveProperty('id');
    expect(result).not.toHaveProperty('createdAt');
    expect(result).not.toHaveProperty('updatedAt');
  });

  it('strips userId from the output', () => {
    expect(
      businessProfileFormSchema.parse(
        buildPersonForm({ userId: 'other-user' }),
      ),
    ).not.toHaveProperty('userId');
  });
});

describe('businessProfileSchema', () => {
  it('requires id and coerces timestamps', () => {
    const result = businessProfileSchema.parse(
      buildPersonForm({
        id: 'bp-1',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-02T00:00:00.000Z',
      }),
    );

    expect(result.createdAt).toEqual(new Date('2024-01-01T00:00:00.000Z'));
    expect(result.updatedAt).toEqual(new Date('2024-01-02T00:00:00.000Z'));
  });

  it('rejects a profile without id', () => {
    expect(
      businessProfileSchema.safeParse(
        buildPersonForm({ createdAt: new Date(), updatedAt: new Date() }),
      ).success,
    ).toBe(false);
  });

  it('applies the same conditional refinements', () => {
    expect(
      businessProfileSchema.safeParse(
        buildOrgForm({
          companyName: '',
          id: 'bp-1',
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ).success,
    ).toBe(false);
  });
});

describe('clientListQuerySchema', () => {
  it('defaults pageSize to the maximum page size', () => {
    expect(clientListQuerySchema.parse({}).pageSize).toBe(MAX_PAGE_SIZE);
    expect(MAX_PAGE_SIZE).not.toBe(DEFAULT_PAGE_SIZE);
  });

  it.each(CLIENT_SORTABLE_FIELDS)('allows sorting by %s', (field) => {
    expect(
      clientListQuerySchema.safeParse({ sortBy: { [field]: 'desc' } }).success,
    ).toBe(true);
  });

  it.each(['userId', 'addressLine1', 'customFields'])(
    'rejects sorting by %s',
    (field) => {
      expect(
        clientListQuerySchema.safeParse({ sortBy: { [field]: 'asc' } }).success,
      ).toBe(false);
    },
  );
});

describe('mapBusinessProfileToDTO', () => {
  it('maps the record to the DTO shape without userId', () => {
    const record = buildBusinessProfileRecord();
    const { userId: _userId, ...expected } = record;

    expect(mapBusinessProfileToDTO(record)).toEqual({
      ...expected,
      customFields: undefined,
    });
  });

  it('omits userId', () => {
    expect(
      mapBusinessProfileToDTO(buildBusinessProfileRecord()),
    ).not.toHaveProperty('userId');
  });

  it('returns new Date instances for timestamps', () => {
    const record = buildBusinessProfileRecord();
    const dto = mapBusinessProfileToDTO(record);

    expect(dto.createdAt).toEqual(record.createdAt);
    expect(dto.createdAt).not.toBe(record.createdAt);
    expect(dto.updatedAt).toEqual(record.updatedAt);
  });

  it('keeps valid custom fields', () => {
    const customFields = [{ order: 0, name: 'VAT', value: '123' }];

    expect(
      mapBusinessProfileToDTO(buildBusinessProfileRecord({ customFields }))
        .customFields,
    ).toEqual(customFields);
  });

  it.each([
    ['null', null],
    ['a non-array JSON value', { foo: 'bar' }],
    ['an array with malformed items', [{ order: 'first', name: 1 }]],
  ])('maps %s custom fields to undefined', (_label, customFields) => {
    expect(
      mapBusinessProfileToDTO(
        buildBusinessProfileRecord({ customFields: customFields as never }),
      ).customFields,
    ).toBeUndefined();
  });
});
