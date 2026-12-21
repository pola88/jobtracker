'use client';

import { getInterviewStepsAction } from '@/actions/interviews';

import { InterviewNotesStepListSkeleton } from '../skeletons/interview-notes-steps-list';
import { LoadError } from './load-error';
import { AddStepForm } from './step-form';
import { StepItem } from './step-item';
import { useInterviewItems } from './use-interview-data';

type StepsPanelProps = {
  interviewId: string;
};

export function StepsPanel({ interviewId }: StepsPanelProps) {
  const { items, hasError, addItem, removeItem } = useInterviewItems(
    getInterviewStepsAction,
    interviewId,
  );
  const isLoading = !items && !hasError;

  return (
    <div className='no-scrollbar h-[50vh] overflow-y-auto flex flex-col gap-4'>
      {isLoading && <InterviewNotesStepListSkeleton />}
      {hasError && <LoadError />}
      {items && <AddStepForm interviewId={interviewId} onCreate={addItem} />}
      {items?.map((step) => (
        <StepItem key={step.id} step={step} onDelete={removeItem} />
      ))}
    </div>
  );
}
