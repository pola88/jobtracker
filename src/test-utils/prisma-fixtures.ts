import {
  type BusinessProfile,
  CompensationType,
  type Interview,
  InterviewStatus,
  type InvoiceLineItem,
  Prisma,
} from '@prisma/client';

const FIXED_CREATED_AT = new Date('2024-01-15T10:00:00.000Z');
const FIXED_UPDATED_AT = new Date('2024-02-20T12:30:00.000Z');

export const buildBusinessProfileRecord = (
  overrides: Partial<BusinessProfile> = {},
): BusinessProfile => ({
  id: 'clbp000000000000000000001',
  firstName: 'Ada',
  lastName: 'Lovelace',
  companyName: null,
  email: 'ada@example.com',
  website: null,
  phoneNumber: null,
  isOrganization: false,
  addressLine1: '123 Main St',
  addressLine2: null,
  city: 'Austin',
  state: 'TX',
  postalCode: '78701',
  country: 'US',
  customFields: null,
  userId: 'user-secret-id',
  createdAt: FIXED_CREATED_AT,
  updatedAt: FIXED_UPDATED_AT,
  isClient: false,
  ...overrides,
});

export const buildInterviewRecord = (
  overrides: Partial<Interview> = {},
): Interview => ({
  id: 'clint00000000000000000001',
  userId: 'user-secret-id',
  company: 'Acme',
  position: 'Engineer',
  recruiter: 'Jane',
  date: new Date('2024-03-01T15:00:00.000Z'),
  link: 'https://acme.example.com/jobs/1',
  compensationType: CompensationType.fixed,
  compensationLower: new Prisma.Decimal('50000.50'),
  compensationUpper: new Prisma.Decimal('70000'),
  currency: 'USD',
  status: InterviewStatus.active,
  createdAt: FIXED_CREATED_AT,
  updatedAt: FIXED_UPDATED_AT,
  ...overrides,
});

export const buildInvoiceLineItemRecord = (
  overrides: Partial<InvoiceLineItem> = {},
): InvoiceLineItem => ({
  id: 'clili00000000000000000001',
  userId: 'user-secret-id',
  description: 'Consulting',
  quantity: new Prisma.Decimal('2.5'),
  rate: new Prisma.Decimal('100.25'),
  createdAt: FIXED_CREATED_AT,
  updatedAt: FIXED_UPDATED_AT,
  ...overrides,
});
