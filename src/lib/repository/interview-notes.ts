import 'server-only';

import { prisma } from '@/lib/prisma';
import { touchInterview } from '@/lib/repository/interviews';
import { UserScopedInterview } from '@/lib/repository/types';
import {
  InterviewNoteCreateDTO,
  InterviewNoteDTO,
  InterviewNoteFormDTO,
  mapInterviewNoteToDTO,
} from '@/lib/validators/interview-note';

type InterviewNoteRef = UserScopedInterview & { noteId: string };

const toInterviewNoteData = (data: InterviewNoteFormDTO) => ({
  content: data.content,
});

const noteWhere = ({ noteId, interviewId, userId }: InterviewNoteRef) => ({
  id: noteId,
  interview: { id: interviewId, userId },
});

export const createInterviewNote = async ({
  interviewId,
  data,
}: {
  interviewId: string;
  data: InterviewNoteCreateDTO;
}): Promise<InterviewNoteDTO> =>
  prisma.$transaction(async (tx) => {
    const note = await tx.interviewNote.create({
      data: {
        interviewId,
        stepId: data.stepId,
        ...toInterviewNoteData(data),
      },
    });
    await touchInterview(interviewId, tx);
    return mapInterviewNoteToDTO(note);
  });

export const updateInterviewNote = async ({
  data,
  ...ref
}: InterviewNoteRef & {
  data: InterviewNoteFormDTO;
}): Promise<InterviewNoteDTO> => {
  const note = await prisma.interviewNote.update({
    where: noteWhere(ref),
    data: toInterviewNoteData(data),
  });
  return mapInterviewNoteToDTO(note);
};

export const findInterviewNoteForUser = async (ref: InterviewNoteRef) =>
  prisma.interviewNote.findFirst({ where: noteWhere(ref) });

export const deleteInterviewNote = async (ref: InterviewNoteRef) =>
  prisma.$transaction(async (tx) => {
    await tx.interviewNote.delete({ where: noteWhere(ref) });
    await touchInterview(ref.interviewId, tx);
  });
