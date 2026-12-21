import {
  CompensationType,
  type Interview,
  InterviewStatus,
  Prisma,
} from '@prisma/client';

const FIXED_CREATED_AT = new Date('2024-01-15T10:00:00.000Z');
const FIXED_UPDATED_AT = new Date('2024-02-20T12:30:00.000Z');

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
