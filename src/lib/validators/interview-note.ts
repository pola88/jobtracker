import { InterviewNote } from '@prisma/client';
import { z } from 'zod';

import { entityIdSchema } from '@/lib/validators/id';

export const interviewNoteBaseSchema = z.object({
  id: entityIdSchema('validation.id_invalid'),
  interviewId: entityIdSchema('validation.interview_id_invalid'),
  content: z
    .string()
    .min(3, 'validation.note_too_short')
    .max(2000, 'validation.note_too_long'),
  createdAt: z.date('validation.created_at_invalid'),
});

export const interviewNoteFormSchema = interviewNoteBaseSchema.pick({
  content: true,
});

export type InterviewNoteDTO = z.infer<typeof interviewNoteBaseSchema>;
export type InterviewNoteFormDTO = z.infer<typeof interviewNoteFormSchema>;

export function mapInterviewNoteToDTO(note: InterviewNote): InterviewNoteDTO {
  return {
    id: note.id,
    interviewId: note.interviewId,
    content: note.content,
    createdAt: new Date(note.createdAt),
  };
}
