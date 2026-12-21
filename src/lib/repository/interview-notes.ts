import 'server-only';

import { prisma } from '@/lib/prisma';
import { touchInterview } from '@/lib/repository/interviews';
import { InterviewNoteFormDTO } from '@/lib/validators/interview-note';

const toInterviewNoteData = (data: InterviewNoteFormDTO) => ({
  content: data.content,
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
  noteId,
  interviewId,
  userId,
  data,
}: {
  noteId: string;
  interviewId: string;
  userId: string;
  data: InterviewNoteFormDTO;
}) =>
  prisma.interviewNote.update({
    where: {
      id: noteId,
      interview: { id: interviewId, userId },
    },
    data: toInterviewNoteData(data),
  });

export const findInterviewNoteForUser = async ({
  noteId,
  interviewId,
  userId,
}: {
  noteId: string;
  interviewId: string;
  userId: string;
}) =>
  prisma.interviewNote.findFirst({
    where: {
      id: noteId,
      interview: { id: interviewId, userId },
    },
  });

export const deleteInterviewNote = async ({
  noteId,
  interviewId,
  userId,
}: {
  noteId: string;
  interviewId: string;
  userId: string;
}) =>
  prisma.$transaction(async (tx) => {
    await tx.interviewNote.delete({
      where: { id: noteId, interview: { id: interviewId, userId } },
    });
    await touchInterview(interviewId, tx);
  });
