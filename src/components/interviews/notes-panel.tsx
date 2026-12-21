import { useState } from 'react';

import { getInterviewNotesAction } from '@/actions/interviews';
import type { InterviewNoteDTO } from '@/lib/validators/interview-note';
import type { InterviewStepDTO } from '@/lib/validators/interview-step';

import { InterviewItemsSkeleton } from '../skeletons/interview-items';
import { AddNoteForm } from './add-note-form';
import { LoadError } from './load-error';
import { NoteItem } from './note-item';
import { useInterviewItems } from './use-interview-items';

type NotesPanelProps = {
  interviewId: string;
  /** Null until they load. */
  steps: InterviewStepDTO[] | null;
  /** Step to write a preparation note for. */
  preparedStepId?: string;
};

export function NotesPanel({
  interviewId,
  steps,
  preparedStepId,
}: NotesPanelProps) {
  const {
    items: notes,
    hasError,
    addItem,
    removeItem,
  } = useInterviewItems(getInterviewNotesAction, interviewId);

  // Cleared once the note exists, so that it doesn't open again to edit.
  const [pendingStepId, setPendingStepId] = useState(preparedStepId);

  const handleCreate = (note: InterviewNoteDTO) => {
    addItem(note);
    setPendingStepId(undefined);
  };

  if (hasError) return <LoadError />;
  if (!notes) return <InterviewItemsSkeleton />;

  const getStepTitle = (stepId?: string | null) =>
    steps?.find(({ id }) => id === stepId)?.title;
  const preparation = notes.find(
    ({ stepId }) => stepId && stepId === pendingStepId,
  );

  return (
    <>
      <AddNoteForm
        interviewId={interviewId}
        // Preparing the same step again edits the note it already has.
        preparedStepId={preparation ? undefined : pendingStepId}
        preparedStepTitle={getStepTitle(preparedStepId)}
        onCreate={handleCreate}
      />
      {notes.map((note) => (
        <NoteItem
          key={note.id}
          note={note}
          stepTitle={getStepTitle(note.stepId)}
          startsEditing={note === preparation}
          onDelete={removeItem}
        />
      ))}
    </>
  );
}
