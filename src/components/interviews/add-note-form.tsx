import { Plus } from 'lucide-react';
import { useState } from 'react';

import { useTranslations } from 'next-intl';

import { addInterviewNoteAction } from '@/actions/interview-notes';
import { Button } from '@/components/button';
import { InterviewNoteDTO } from '@/lib/validators/interview-note';

import { InterviewNoteForm } from '../forms/interview-note';

type AddNoteFormProps = {
  interviewId: string;
  onCreate: (note: InterviewNoteDTO) => void;
};

export function AddNoteForm({ interviewId, onCreate }: AddNoteFormProps) {
  const t = useTranslations('interview-notes');
  const [isOpen, setIsOpen] = useState(false);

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
      <InterviewNoteForm
        action={(data) => addInterviewNoteAction(interviewId, data)}
        onCancel={() => setIsOpen(false)}
        onSuccess={(note) => {
          onCreate(note);
          setIsOpen(false);
        }}
      />
    </div>
  );
}
