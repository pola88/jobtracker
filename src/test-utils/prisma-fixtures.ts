import {
  CompensationType,
  type Interview,
  type InterviewNote,
  InterviewStatus,
  type InterviewStep,
  InterviewStepStatus,
  InterviewStepType,
  Prisma,
  type User,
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
  recruiterRole: null,
  source: null,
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

export const buildUserRecord = (overrides: Partial<User> = {}): User => ({
  id: 'user-secret-id',
  email: 'owner@example.com',
  passwordHash: 'hashed-password',
  tokenVersion: 0,
  name: null,
  staleAfterDays: 14,
  ghostedAfterDays: 28,
  createdAt: FIXED_CREATED_AT,
  updatedAt: FIXED_UPDATED_AT,
  ...overrides,
});

export const buildInterviewNoteRecord = (
  overrides: Partial<InterviewNote> = {},
): InterviewNote => ({
  id: 'clnote0000000000000000001',
  interviewId: 'clint00000000000000000001',
  stepId: null,
  content: 'Great call',
  createdAt: FIXED_CREATED_AT,
  ...overrides,
});

export const buildInterviewStepRecord = (
  overrides: Partial<InterviewStep> = {},
): InterviewStep => ({
  id: 'clstep0000000000000000001',
  interviewId: 'clint00000000000000000001',
  type: InterviewStepType.interview,
  title: 'Technical interview',
  scheduledAt: new Date('2024-03-05T15:00:00.000Z'),
  status: InterviewStepStatus.scheduled,
  notes: null,
  createdAt: FIXED_CREATED_AT,
  updatedAt: FIXED_UPDATED_AT,
  ...overrides,
});
