'use client';

import { getInterviewNotesAction } from '@/actions/interviews';

import { InterviewNotesStepListSkeleton } from '../skeletons/interview-notes-steps-list';
import { AddNoteForm } from './add-note-form';
import { LoadError } from './load-error';
import { NoteItem } from './note-item';
import { useInterviewItems } from './use-interview-data';

type NotesPanelProps = {
  interviewId: string;
};

export function NotesPanel({ interviewId }: NotesPanelProps) {
  const { items, hasError, addItem, removeItem } = useInterviewItems(
    getInterviewNotesAction,
    interviewId,
  );
  const isLoading = !items && !hasError;

  return (
    <div className='no-scrollbar h-[50vh] overflow-y-auto flex flex-col gap-4'>
      {isLoading && <InterviewNotesStepListSkeleton />}
      {hasError && <LoadError />}
      {items && <AddNoteForm interviewId={interviewId} onCreate={addItem} />}
      {items?.map((note) => (
        <NoteItem key={note.id} note={note} onDelete={removeItem} />
      ))}
    </div>
  );
}
