import { Plus } from 'lucide-react';
import { useState } from 'react';

import { useTranslations } from 'next-intl';

import { addInterviewNoteAction } from '@/actions/interview-notes';
import { Button } from '@/components/button';
import { InterviewNoteDTO } from '@/lib/validators/interview-note';

import { InterviewNoteForm } from '../forms/interview-note';
import { PreparationLabel } from './preparation-label';

type AddNoteFormProps = {
  interviewId: string;
  /** Opens the form to write what to prepare for this step. */
  preparedStepId?: string;
  preparedStepTitle?: string;
  onCreate: (note: InterviewNoteDTO) => void;
};

export function AddNoteForm({
  interviewId,
  preparedStepId,
  preparedStepTitle,
  onCreate,
}: AddNoteFormProps) {
  const t = useTranslations('interview-notes');
  const [stepId, setStepId] = useState(preparedStepId);
  const [isOpen, setIsOpen] = useState(Boolean(preparedStepId));

  // Only the first note is for the step.
  const close = () => {
    setIsOpen(false);
    setStepId(undefined);
  };

  if (!isOpen) {
    return (
      <Button
        variant='dashed'
        size='xlg'
        onClick={() => setIsOpen(true)}
        className='h-auto min-h-12 justify-start text-left whitespace-normal'
      >
        <Plus /> {t('add')}
      </Button>
    );
  }

  return (
    <div className='panel p-4'>
      {stepId && <PreparationLabel stepTitle={preparedStepTitle} />}
      <InterviewNoteForm
        action={(data) =>
          addInterviewNoteAction(interviewId, { ...data, stepId })
        }
        onCancel={close}
        onSuccess={(note) => {
          onCreate(note);
          close();
        }}
      />
    </div>
  );
}
