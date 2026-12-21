import { CompensationType, Interview, InterviewStatus } from '@prisma/client';
import { z } from 'zod';

import { entityIdSchema } from '@/lib/validators/id';
import { createListQuerySchema } from '@/lib/validators/list-query';

export const CURRENCIES = ['USD', 'ARS', 'EUR', 'GBP'] as const;

// 0 and empty input both mean "not set".
const optionalCompensationSchema = z.coerce
  .number()
  .optional()
  .transform((value) => value || undefined);

export const interviewBaseSchema = z.object({
  id: entityIdSchema(),
  company: z.string().min(2, 'La empresa es obligatoria'),
  position: z.string().optional().nullable(),
  recruiter: z
    .string()
    .optional()
    .nullable()
    .transform((value) => value?.trim() || null),
  date: z.coerce.date({ error: 'La fecha es obligatoria' }),
  compensationType: z.enum(CompensationType),
  compensationLower: optionalCompensationSchema,
  compensationUpper: optionalCompensationSchema,
  currency: z.enum(CURRENCIES),
  status: z.enum(InterviewStatus, {
    error: 'El estado es obligatorio',
  }),
  link: z
    .url({ protocol: /^https?$/ })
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

export const interviewStatusUpdateSchema = interviewBaseSchema.pick({
  id: true,
  status: true,
});

export type InterviewFormDTO = z.infer<typeof interviewFormSchema>;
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

export const interviewListQuerySchema = createListQuerySchema(
  INTERVIEW_SORTABLE_FIELDS,
);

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
