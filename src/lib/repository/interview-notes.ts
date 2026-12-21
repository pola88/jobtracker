import 'server-only';

import { prisma } from '@/lib/prisma';
import { touchInterview } from '@/lib/repository/interviews';
import { UserScopedInterview } from '@/lib/repository/types';
import { InterviewNoteFormDTO } from '@/lib/validators/interview-note';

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
  data: InterviewNoteFormDTO;
}) =>
  prisma.$transaction(async (tx) => {
    const note = await tx.interviewNote.create({
      data: { interviewId, ...toInterviewNoteData(data) },
    });
    await touchInterview(interviewId, tx);
    return note;
  });

export const updateInterviewNote = async ({
  data,
  ...ref
}: InterviewNoteRef & { data: InterviewNoteFormDTO }) =>
  prisma.interviewNote.update({
    where: noteWhere(ref),
    data: toInterviewNoteData(data),
  });

export const findInterviewNoteForUser = async (ref: InterviewNoteRef) =>
  prisma.interviewNote.findFirst({ where: noteWhere(ref) });

export const deleteInterviewNote = async (ref: InterviewNoteRef) =>
  prisma.$transaction(async (tx) => {
    await tx.interviewNote.delete({ where: noteWhere(ref) });
    await touchInterview(ref.interviewId, tx);
  });
