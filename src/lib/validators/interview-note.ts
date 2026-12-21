import { InterviewNote } from '@prisma/client';
import { z } from 'zod';

import { entityIdSchema } from '@/lib/validators/id';

export const interviewNoteBaseSchema = z.object({
  id: entityIdSchema('validation.id_invalid'),
  interviewId: entityIdSchema('validation.interview_id_invalid'),
  /** The step it prepares. */
  stepId: entityIdSchema('validation.id_invalid').nullable(),
  content: z
    .string()
    .min(3, 'validation.note_too_short')
    .max(2000, 'validation.note_too_long'),
  createdAt: z.date('validation.created_at_invalid'),
});

export const interviewNoteFormSchema = interviewNoteBaseSchema.pick({
  content: true,
});

export const interviewNoteCreateSchema = interviewNoteFormSchema.extend({
  stepId: interviewNoteBaseSchema.shape.stepId.optional(),
});

export type InterviewNoteDTO = z.infer<typeof interviewNoteBaseSchema>;
export type InterviewNoteFormDTO = z.infer<typeof interviewNoteFormSchema>;
export type InterviewNoteCreateDTO = z.infer<typeof interviewNoteCreateSchema>;

export function mapInterviewNoteToDTO(note: InterviewNote): InterviewNoteDTO {
  return {
    id: note.id,
    interviewId: note.interviewId,
    stepId: note.stepId,
    content: note.content,
    createdAt: new Date(note.createdAt),
  };
}
