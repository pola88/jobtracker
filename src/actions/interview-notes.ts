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
import { findInterviewStepForUser } from '@/lib/repository/interview-steps';
import { findInterviewForUser } from '@/lib/repository/interviews';
import { ActionResponseBase } from '@/lib/types';
import {
  InterviewNoteCreateDTO,
  InterviewNoteDTO,
  InterviewNoteFormDTO,
  interviewNoteCreateSchema,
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
  formData: InterviewNoteCreateDTO,
): Promise<ActionResponse> {
  try {
    const user = await requireCurrentUser();

    const parsed = interviewNoteCreateSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, message: 'action_errors.note_invalid' };
    }

    const interview = await findInterviewForUser({
      id: interviewId,
      userId: user.id,
    });

    if (!interview) {
      return { success: false, message: 'action_errors.interview_not_found' };
    }

    const { stepId } = parsed.data;
    if (
      stepId &&
      !(await findInterviewStepForUser({
        stepId,
        interviewId: interview.id,
        userId: user.id,
      }))
    ) {
      return { success: false, message: 'action_errors.step_not_found' };
    }

    const note = await createInterviewNote({
      interviewId: interview.id,
      data: parsed.data,
    });

    invalidateInterviewCaches();
    updateTag(interviewNotesTag(interviewId));

    return {
      success: true,
      note,
    };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'action_errors.note_save_failed' };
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
      return { success: false, message: 'action_errors.note_invalid' };
    }

    const interview = await findInterviewForUser({
      id: interviewId,
      userId: user.id,
    });

    if (!interview) {
      return { success: false, message: 'action_errors.note_invalid' };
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
    return { success: false, message: 'action_errors.note_invalid' };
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
      return { success: false, message: 'action_errors.note_not_found' };
    }

    await deleteInterviewNote({ noteId, interviewId, userId: user.id });

    invalidateInterviewCaches();
    updateTag(interviewNotesTag(interviewId));
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'action_errors.note_delete_failed' };
  }
}
