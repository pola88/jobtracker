import {
  type InterviewStep,
  InterviewStepStatus,
  InterviewStepType,
} from '@prisma/client';
import { z } from 'zod';

import { entityIdSchema } from '@/lib/validators/id';

export { InterviewStepStatus, InterviewStepType };

/** Steps that don't have a result yet. */
export const PENDING_STEP_STATUSES: InterviewStepStatus[] = [
  'scheduled',
  'waiting',
];

export const interviewStepBaseSchema = z.object({
  id: entityIdSchema(),
  interviewId: entityIdSchema('validation.interview_id_invalid'),
  type: z.enum(InterviewStepType, { error: 'validation.option_invalid' }),
  title: z.string().min(2, 'validation.title_required'),
  status: z.enum(InterviewStepStatus, { error: 'validation.status_invalid' }),
  // Without nullable(), coerce would turn a missing date into 1970.
  scheduledAt: z.coerce.date({ error: 'validation.date_invalid' }).nullable(),
  notes: z
    .union([z.string(), z.literal('')])
    .optional()
    .transform((value): string | undefined => {
      if (!value) return undefined;
      const trimmed = value.trim();
      return trimmed === '' ? undefined : trimmed;
    }),
});

export const interviewStepFormSchema = interviewStepBaseSchema.omit({
  id: true,
  interviewId: true,
});

export type InterviewStepDTO = z.infer<typeof interviewStepBaseSchema>;
export type InterviewStepFormDTO = z.infer<typeof interviewStepFormSchema>;

export function mapInterviewStepToDTO(step: InterviewStep): InterviewStepDTO {
  return {
    id: step.id,
    interviewId: step.interviewId,
    type: step.type,
    title: step.title,
    status: step.status,
    scheduledAt: step.scheduledAt && new Date(step.scheduledAt),
    notes: step.notes ?? undefined,
  };
}
