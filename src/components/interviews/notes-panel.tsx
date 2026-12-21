import { getInterviewNotesAction } from '@/actions/interviews';

import { InterviewItemsSkeleton } from '../skeletons/interview-items';
import { AddNoteForm } from './add-note-form';
import { LoadError } from './load-error';
import { NoteItem } from './note-item';
import { useInterviewItems } from './use-interview-items';

type NotesPanelProps = {
  interviewId: string;
};

export function NotesPanel({ interviewId }: NotesPanelProps) {
  const {
    items: notes,
    hasError,
    addItem,
    removeItem,
  } = useInterviewItems(getInterviewNotesAction, interviewId);

  if (hasError) return <LoadError />;
  if (!notes) return <InterviewItemsSkeleton />;

  return (
    <>
      <AddNoteForm interviewId={interviewId} onCreate={addItem} />
      {notes.map((note) => (
        <NoteItem key={note.id} note={note} onDelete={removeItem} />
      ))}
    </>
  );
}
