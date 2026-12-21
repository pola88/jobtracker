import { Clock } from 'lucide-react';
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

type NoteItemProps = {
  note: InterviewNoteDTO;
  onDelete: (noteId: string) => void;
};

export function NoteItem({ note, onDelete }: NoteItemProps) {
  const t = useTranslations('common');
  const locale = useLocale();
  const [editMode, setEditMode] = useState(false);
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
    <div className='rounded-2xl border border-border/60 bg-card/80 p-4 shadow-xs relative group/interview-note'>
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
          <div className='group-hover/interview-note:visible invisible absolute right-1 top-1'>
            <EditButton onClick={() => setEditMode(true)} />
            <DeleteButtonWithConfirm onConfirm={handleDelete} />
          </div>

          <div className='flex gap-2 items-center'>
            <Clock className='h-3.5 w-3.5 text-gray-500' />
            <span className='text-xs text-gray-500'>
              {daysFromNow(currentNote.createdAt, locale)}
            </span>
          </div>
          <p className='text-sm text-gray-700 leading-relaxed whitespace-pre-wrap mt-2'>
            {currentNote.content}
          </p>
        </>
      )}
    </div>
  );
}
