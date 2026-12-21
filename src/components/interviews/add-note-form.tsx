'use client';

import { useTranslations } from 'next-intl';

import { addInterviewNoteAction } from '@/actions/interview-notes';
import { InterviewNoteDTO } from '@/lib/validators/interview-note';

import { InterviewNoteForm } from '../forms/interview-note';
import { ExpandableForm } from './expandable-form';

type AddNoteFormProps = {
  interviewId: string;
  onCreate: (note: InterviewNoteDTO) => void;
};

export function AddNoteForm({ interviewId, onCreate }: AddNoteFormProps) {
  const t = useTranslations('interview-notes');

  return (
    <ExpandableForm label={t('add')}>
      {(close) => (
        <InterviewNoteForm
          action={(data) => addInterviewNoteAction(interviewId, data)}
          onCancel={close}
          onSuccess={(note) => {
            onCreate(note);
            close();
          }}
        />
      )}
    </ExpandableForm>
  );
}
