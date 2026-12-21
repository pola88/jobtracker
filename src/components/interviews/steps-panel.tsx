import { useTranslations } from 'next-intl';

import { sortStepsNewestFirst } from '@/lib/helpers/steps';
import { InterviewStepDTO } from '@/lib/validators/interview-step';

import { InterviewItemsSkeleton } from '../skeletons/interview-items';
import { AddStepForm } from './add-step-form';
import { LoadError } from './load-error';
import { StepItem } from './step-item';

type StepsPanelProps = {
  interviewId: string;
  /** Null until they load. */
  steps: InterviewStepDTO[] | null;
  hasError: boolean;
  isAdding: boolean;
  onCloseForm: () => void;
  onCreate: (step: InterviewStepDTO) => void;
  onUpdate: (step: InterviewStepDTO) => void;
  onDelete: (stepId: string) => void;
};

export function StepsPanel({
  interviewId,
  steps,
  hasError,
  isAdding,
  onCloseForm,
  onCreate,
  onUpdate,
  onDelete,
}: StepsPanelProps) {
  const t = useTranslations('interview.detail');

  if (hasError) return <LoadError />;
  if (!steps) return <InterviewItemsSkeleton />;

  return (
    <>
      {isAdding && (
        <AddStepForm
          interviewId={interviewId}
          onCreate={onCreate}
          onClose={onCloseForm}
        />
      )}
      {steps.length === 0 && !isAdding && (
        <p className='text-sm text-muted-foreground'>{t('no_steps')}</p>
      )}
      <ol className='flex flex-col'>
        {sortStepsNewestFirst(steps).map((step) => (
          <li
            key={step.id}
            className='relative pb-4 pl-7 before:absolute before:top-6 before:bottom-0 before:left-[5px] before:w-0.5 before:bg-input last:pb-0 last:before:hidden'
          >
            <span
              aria-hidden='true'
              className='absolute top-1.5 left-0 size-3 rounded-full bg-primary'
            />
            <StepItem step={step} onUpdate={onUpdate} onDelete={onDelete} />
          </li>
        ))}
      </ol>
    </>
  );
}
