'use server';

import { updateTag } from 'next/cache';

import { invalidateInterviewCaches } from '@/actions/interviews';
import { requireCurrentUser } from '@/lib/auth';
import {
  createInterviewNote,
  deleteInterviewNote,
  findInterviewNoteForUser,
  updateInterviewNote as updateInterviewNoteInDb,
} from '@/lib/repository/interview-notes';
import { findInterviewForUser } from '@/lib/repository/interviews';
import { ActionResponseBase } from '@/lib/types';
import {
  InterviewNoteDTO,
  InterviewNoteFormDTO,
  interviewNoteBaseSchema,
  interviewNoteFormSchema,
} from '@/lib/validators/interview-note';

type DeleteInterviewNoteAttrs = {
  noteId: string;
  interviewId: string;
};

export type ActionResponse = ActionResponseBase & {
  note?: InterviewNoteDTO;
};

export async function addInterviewNoteAction(
  interviewId: string,
  formData: InterviewNoteFormDTO,
): Promise<ActionResponse> {
  try {
    const parsed = interviewNoteFormSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, message: 'Nota inválida' };
    }

    const user = await requireCurrentUser();
    const interview = await findInterviewForUser({
      id: interviewId,
      userId: user.id,
    });

    if (!interview) {
      return { success: false, message: 'Entrevista no encontrada' };
    }

    const note = await createInterviewNote({
      interviewId: interview.id,
      data: parsed.data,
    });

    invalidateInterviewCaches();
    updateTag(`interviews-notes-${interviewId}`);

    return {
      success: true,
      message: 'Nota agregada',
      note: note as InterviewNoteDTO,
    };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'No se pudo guardar la nota' };
  }
}

export async function updateInterviewNote(
  interviewId: string,
  noteId: string,
  formData: InterviewNoteFormDTO,
): Promise<ActionResponse> {
  const parsed = interviewNoteFormSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, message: 'Invalid note' };
  }

  const user = await requireCurrentUser();
  const interview = await findInterviewForUser({
    id: interviewId,
    userId: user.id,
  });

  if (!interview) {
    return { success: false, message: 'Invalid note' };
  }

  const note = await updateInterviewNoteInDb({
    noteId,
    interviewId: interview.id,
    data: parsed.data,
  });

  if (!note) {
    return { success: false, message: 'Invalid note' };
  }

  const parsedNote = interviewNoteBaseSchema.safeParse(note);

  return { success: true, note: parsedNote.data };
}

export async function deleteInterviewNoteAction({
  noteId,
  interviewId,
}: DeleteInterviewNoteAttrs): Promise<void> {
  try {
    const user = await requireCurrentUser();
    const note = await findInterviewNoteForUser({
      noteId,
      interviewId,
      userId: user.id,
    });

    if (!note) {
      return;
    }

    await deleteInterviewNote({ noteId, interviewId });

    invalidateInterviewCaches();
    updateTag(`interviews-notes-${interviewId}`);
  } catch (error) {
    console.error(error);
    throw error;
  }
}
