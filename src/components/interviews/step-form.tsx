'use client';

import { useTranslations } from 'next-intl';

import { addInterviewStepAction } from '@/actions/interview-steps';
import { InterviewStepDTO } from '@/lib/validators/interview-step';

import { InterviewStepForm } from '../forms/interview-step';
import { ExpandableForm } from './expandable-form';

type AddStepFormProps = {
  interviewId: string;
  onCreate: (step: InterviewStepDTO) => void;
};

export function AddStepForm({ interviewId, onCreate }: AddStepFormProps) {
  const t = useTranslations('interview-step');

  return (
    <ExpandableForm label={t('add')}>
      {(close) => (
        <InterviewStepForm
          action={(data) => addInterviewStepAction(interviewId, data)}
          defaultValues={{
            title: '',
            status: 'scheduled',
            notes: '',
            scheduledAt: new Date(),
          }}
          onCancel={close}
          onSuccess={(step) => {
            onCreate(step);
            close();
          }}
        />
      )}
    </ExpandableForm>
  );
}
