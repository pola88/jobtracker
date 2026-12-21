import { type InterviewStep, InterviewStepStatus } from '@prisma/client';
import { z } from 'zod';

import { entityIdSchema } from '@/lib/validators/id';

export { InterviewStepStatus };

export const interviewStepBaseSchema = z.object({
  id: entityIdSchema(),
  interviewId: entityIdSchema('Interview ID is invalid'),
  title: z.string().min(2, 'Title is required'),
  status: z.enum(InterviewStepStatus, { error: 'Status is invalid' }),
  scheduledAt: z.coerce.date(),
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

// The form requires a date, but the column is nullable.
export type InterviewStepDTO = Omit<
  z.infer<typeof interviewStepBaseSchema>,
  'scheduledAt'
> & { scheduledAt: Date | null };
export type InterviewStepFormDTO = z.infer<typeof interviewStepFormSchema>;

export function mapInterviewStepToDTO(step: InterviewStep): InterviewStepDTO {
  return {
    id: step.id,
    interviewId: step.interviewId,
    title: step.title,
    status: step.status,
    scheduledAt: step.scheduledAt && new Date(step.scheduledAt),
    notes: step.notes ?? undefined,
  };
}
