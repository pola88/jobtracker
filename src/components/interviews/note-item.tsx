import { useState } from 'react';

import { useLocale, useTranslations } from 'next-intl';

import {
  deleteInterviewNoteAction,
  updateInterviewNoteAction,
} from '@/actions/interview-notes';
import { InterviewNoteForm } from '@/components/forms/interview-note';
import { daysFromNow } from '@/lib/helpers/date';
import { InterviewNoteDTO } from '@/lib/validators/interview-note';

import { DeleteButtonWithConfirm } from '../button/delete-btn';
import { EditButton } from '../button/edit-btn';
import { PreparationLabel } from './preparation-label';

type NoteItemProps = {
  note: InterviewNoteDTO;
  /** Title of the step it prepares. */
  stepTitle?: string;
  startsEditing?: boolean;
  onDelete: (noteId: string) => void;
};

export function NoteItem({
  note,
  stepTitle,
  startsEditing = false,
  onDelete,
}: NoteItemProps) {
  const t = useTranslations('common');
  const locale = useLocale();
  const [editMode, setEditMode] = useState(startsEditing);
  const [currentNote, setCurrentNote] = useState(note);

  const handleDelete = async () => {
    const result = await deleteInterviewNoteAction({
      noteId: note.id,
      interviewId: note.interviewId,
    });
    if (result.success) onDelete(note.id);
    return result;
  };

  const handleSaved = (savedNote: InterviewNoteDTO) => {
    setCurrentNote(savedNote);
    setEditMode(false);
  };

  return (
    <article className='panel reveal-group p-4'>
      {stepTitle && <PreparationLabel stepTitle={stepTitle} />}
      {editMode && (
        <InterviewNoteForm
          action={(data) =>
            updateInterviewNoteAction(note.interviewId, note.id, data)
          }
          defaultValues={{
            content: currentNote.content,
          }}
          submitLabel={t('save')}
          onCancel={() => setEditMode(false)}
          onSuccess={handleSaved}
        />
      )}
      {!editMode && (
        <>
          <p className='text-sm leading-relaxed whitespace-pre-wrap wrap-anywhere'>
            {currentNote.content}
          </p>
          <div className='mt-1 flex items-center justify-between'>
            <span className='text-xs text-muted-foreground'>
              {daysFromNow(currentNote.createdAt, locale)}
            </span>
            <div className='reveal-on-hover -mr-2 -mb-2 flex'>
              <EditButton onClick={() => setEditMode(true)} />
              <DeleteButtonWithConfirm onConfirm={handleDelete} />
            </div>
          </div>
        </>
      )}
    </article>
  );
}
