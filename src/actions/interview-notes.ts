'use server';

import { updateTag } from 'next/cache';

import { requireCurrentUser } from '@/lib/auth';
import { interviewNotesTag, invalidateInterviewCaches } from '@/lib/cache-tags';
import {
  createInterviewNote,
  deleteInterviewNote,
  findInterviewNoteForUser,
  updateInterviewNote,
} from '@/lib/repository/interview-notes';
import { findInterviewForUser } from '@/lib/repository/interviews';
import { ActionResponseBase } from '@/lib/types';
import {
  InterviewNoteDTO,
  InterviewNoteFormDTO,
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
    const user = await requireCurrentUser();

    const parsed = interviewNoteFormSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, message: 'Nota inválida' };
    }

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
    updateTag(interviewNotesTag(interviewId));

    return {
      success: true,
      message: 'Nota agregada',
      note,
    };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'No se pudo guardar la nota' };
  }
}

export async function updateInterviewNoteAction(
  interviewId: string,
  noteId: string,
  formData: InterviewNoteFormDTO,
): Promise<ActionResponse> {
  try {
    const user = await requireCurrentUser();

    const parsed = interviewNoteFormSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, message: 'Invalid note' };
    }

    const interview = await findInterviewForUser({
      id: interviewId,
      userId: user.id,
    });

    if (!interview) {
      return { success: false, message: 'Invalid note' };
    }

    const note = await updateInterviewNote({
      noteId,
      interviewId: interview.id,
      userId: user.id,
      data: parsed.data,
    });

    updateTag(interviewNotesTag(interview.id));

    return { success: true, note };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'Invalid note' };
  }
}

export async function deleteInterviewNoteAction({
  noteId,
  interviewId,
}: DeleteInterviewNoteAttrs): Promise<ActionResponseBase> {
  try {
    const user = await requireCurrentUser();
    const note = await findInterviewNoteForUser({
      noteId,
      interviewId,
      userId: user.id,
    });

    if (!note) {
      return { success: false, message: 'Nota no encontrada' };
    }

    await deleteInterviewNote({ noteId, interviewId, userId: user.id });

    invalidateInterviewCaches();
    updateTag(interviewNotesTag(interviewId));
    return { success: true, message: 'Nota eliminada' };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'No se pudo eliminar la nota' };
  }
}
