import { InterviewNote } from '@prisma/client';
import { z } from 'zod';

import { entityIdSchema } from '@/lib/validators/id';

export const interviewNoteBaseSchema = z.object({
  id: entityIdSchema('ID is invalid'),
  interviewId: entityIdSchema('Interview ID is invalid'),
  content: z
    .string()
    .min(3, 'Note must be at least 3 characters')
    .max(2000, 'Note is too long'),
  createdAt: z.date('Created at is invalid'),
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
