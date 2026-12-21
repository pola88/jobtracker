/** @jest-environment node */
import type { BusinessProfileDTO } from '@/lib/validators/business-profile';

import {
  getBusinessProfileAddress,
  getBusinessProfileCity,
  getBusinessProfileFullAddress,
  getBusinessProfileName,
} from './business-profile';

const buildProfile = (
  overrides: Partial<BusinessProfileDTO> = {},
): BusinessProfileDTO => ({
  id: 'bp-1',
  firstName: 'Ada',
  lastName: 'Lovelace',
  companyName: null,
  email: null,
  website: null,
  phoneNumber: null,
  isOrganization: false,
  addressLine1: '123 Main St',
  addressLine2: null,
  city: 'Austin',
  state: 'TX',
  postalCode: '78701',
  country: 'US',
  isClient: false,
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-01T00:00:00.000Z'),
  customFields: undefined,
  ...overrides,
});

describe('getBusinessProfileName', () => {
  it('returns an empty string when the profile is null', () => {
    expect(getBusinessProfileName(null)).toBe('');
  });

  it('returns the company name when present', () => {
    expect(
      getBusinessProfileName(buildProfile({ companyName: 'Acme Inc' })),
    ).toBe('Acme Inc');
  });

  it('falls back to "firstName lastName" when company name is missing', () => {
    expect(getBusinessProfileName(buildProfile())).toBe('Ada Lovelace');
  });

  it('falls back to the person name when company name is an empty string', () => {
    expect(getBusinessProfileName(buildProfile({ companyName: '' }))).toBe(
      'Ada Lovelace',
    );
  });

  it('trims the person name when one part is empty', () => {
    expect(getBusinessProfileName(buildProfile({ lastName: '' }))).toBe('Ada');
  });

  it('does not render "null" when name parts are missing and there is no company', () => {
    expect(
      getBusinessProfileName(
        buildProfile({ firstName: null, lastName: null, companyName: null }),
      ),
    ).toBe('');
  });
});

describe('getBusinessProfileAddress', () => {
  it('returns an empty string when the profile is null', () => {
    expect(getBusinessProfileAddress(null)).toBe('');
  });

  it('returns only addressLine1 when addressLine2 is missing', () => {
    expect(getBusinessProfileAddress(buildProfile())).toBe('123 Main St');
  });

  it('joins addressLine1 and addressLine2 with a space', () => {
    expect(
      getBusinessProfileAddress(buildProfile({ addressLine2: 'Apt 4' })),
    ).toBe('123 Main St Apt 4');
  });
});

describe('getBusinessProfileCity', () => {
  it('returns an empty string when the profile is null', () => {
    expect(getBusinessProfileCity(null)).toBe('');
  });

  it('formats "city, state postalCode"', () => {
    expect(getBusinessProfileCity(buildProfile())).toBe('Austin, TX 78701');
  });

  it('keeps the trailing comma when state and postal code are empty', () => {
    expect(
      getBusinessProfileCity(buildProfile({ state: '', postalCode: '' })),
    ).toBe('Austin,');
  });
});

describe('getBusinessProfileFullAddress', () => {
  it('joins address and city with a comma', () => {
    expect(
      getBusinessProfileFullAddress(buildProfile({ addressLine2: 'Apt 4' })),
    ).toBe('123 Main St Apt 4, Austin, TX 78701');
  });

  it('returns an empty string when the profile is null', () => {
    expect(getBusinessProfileFullAddress(null)).toBe('');
  });
});
