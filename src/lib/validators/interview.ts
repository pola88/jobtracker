import {
  CompensationType,
  Interview,
  InterviewStatus,
  InterviewStep,
} from '@prisma/client';
import { z } from 'zod';

import { entityIdSchema } from '@/lib/validators/id';
import { createListQuerySchema } from '@/lib/validators/list-query';

export const CURRENCIES = ['USD', 'ARS', 'EUR', 'GBP'] as const;

// 0 and empty input both mean "not set".
const optionalCompensationSchema = z.coerce
  .number({ error: 'validation.number_invalid' })
  .optional()
  .transform((value) => value || undefined);

const optionalTextSchema = z
  .string()
  .optional()
  .nullable()
  .transform((value) => value?.trim() || null);

export const interviewBaseSchema = z.object({
  id: entityIdSchema(),
  company: z.string().min(2, 'validation.company_required'),
  position: optionalTextSchema,
  recruiter: optionalTextSchema,
  recruiterRole: optionalTextSchema,
  source: optionalTextSchema,
  date: z.coerce.date({ error: 'validation.date_required' }),
  compensationType: z.enum(CompensationType, {
    error: 'validation.option_invalid',
  }),
  compensationLower: optionalCompensationSchema,
  compensationUpper: optionalCompensationSchema,
  currency: z.enum(CURRENCIES, { error: 'validation.option_invalid' }),
  status: z.enum(InterviewStatus, {
    error: 'validation.status_required',
  }),
  link: z
    .url({ protocol: /^https?$/, error: 'validation.link_invalid' })
    .or(z.literal(''))
    .transform((value) => value || null)
    .optional()
    .nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const interviewFormSchema = interviewBaseSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

/** The status has its own action. */
export const interviewUpdateSchema = interviewFormSchema.omit({ status: true });

export const interviewStatusUpdateSchema = interviewBaseSchema.pick({
  id: true,
  status: true,
});

export type InterviewFormDTO = z.infer<typeof interviewFormSchema>;
export type InterviewUpdateDTO = z.infer<typeof interviewUpdateSchema>;
export type InterviewDTO = z.infer<typeof interviewBaseSchema>;

const getCurrency = (currentCurrency: string | null) =>
  CURRENCIES.find((currency: string) => currency === currentCurrency) ?? 'USD';

export const INTERVIEW_SORTABLE_FIELDS = [
  'company',
  'position',
  'date',
  'status',
  'updatedAt',
  'createdAt',
] as const;

export const statusGroupSchema = z.enum([
  'active',
  'applied',
  'stand_by',
  'saved',
  'closed',
]);

export type StatusGroup = z.infer<typeof statusGroupSchema>;

/** Filters of the list. Together they cover every status. */
export const STATUS_GROUPS = {
  active: ['active', 'offer'],
  applied: ['applied'],
  stand_by: ['stand_by'],
  saved: ['saved'],
  closed: ['accepted', 'rejected', 'not_interested', 'ghosted'],
} satisfies Record<StatusGroup, InterviewStatus[]>;

export const MAX_SEARCH_LENGTH = 100;

export const interviewListQuerySchema = createListQuerySchema(
  INTERVIEW_SORTABLE_FIELDS,
).extend({
  group: statusGroupSchema.optional(),
  /** Text to find in the company or the position. */
  search: z.string().trim().max(MAX_SEARCH_LENGTH).optional(),
});

export type InterviewListQueryInput = z.input<typeof interviewListQuerySchema>;
export type InterviewListQuery = z.infer<typeof interviewListQuerySchema>;

const toOptionalNumber = (value: Interview['compensationLower']) =>
  value === null ? undefined : Number(value);

export function mapInterviewToDTO(interview: Interview): InterviewDTO {
  const { userId: _userId, ...rest } = interview;
  return {
    ...rest,
    currency: getCurrency(interview.currency),
    compensationUpper: toOptionalNumber(interview.compensationUpper),
    compensationLower: toOptionalNumber(interview.compensationLower),
    date: new Date(interview.date),
    createdAt: new Date(interview.createdAt),
    updatedAt: new Date(interview.updatedAt),
  };
}

type NextStep = Pick<InterviewStep, 'title' | 'status' | 'scheduledAt'>;

/** An application in the list, with its first step that has no result yet. */
export type InterviewListItemDTO = InterviewDTO & {
  nextStep: NextStep | null;
  /** Null when it doesn't need attention. */
  daysWithoutNews: number | null;
};

export function mapInterviewToListItemDTO({
  steps: [nextStep],
  ...interview
}: Interview & {
  steps: NextStep[];
}): Omit<InterviewListItemDTO, 'daysWithoutNews'> {
  return {
    ...mapInterviewToDTO(interview),
    nextStep: nextStep
      ? {
          title: nextStep.title,
          status: nextStep.status,
          scheduledAt: nextStep.scheduledAt && new Date(nextStep.scheduledAt),
        }
      : null,
  };
}
