'use client';

import { useState } from 'react';

import { useTranslations } from 'next-intl';

import { getInterviewStepsAction } from '@/actions/interviews';
import { cn } from '@/lib/utils';
import { InterviewDTO } from '@/lib/validators/interview';
import { InterviewStepDTO } from '@/lib/validators/interview-step';

import { DetailPanel } from './detail-panel';
import { InterviewFacts } from './interview-facts';
import { InterviewHeader } from './interview-header';
import { NotesPanel } from './notes-panel';
import { StepsPanel } from './steps-panel';
import { useInterviewItems } from './use-interview-items';
import { useStatusSuggestion } from './use-status-suggestion';

const PANELS = ['timeline', 'notes', 'facts'] as const;

type InterviewDetailProps = {
  interview: InterviewDTO;
  /** Opens the form of a new step. */
  startsAddingStep?: boolean;
  /** Step to write a preparation note for. */
  preparedStepId?: string;
};

export function InterviewDetail({
  interview,
  startsAddingStep = false,
  preparedStepId,
}: InterviewDetailProps) {
  const t = useTranslations('interview.detail');
  const suggestStatus = useStatusSuggestion();
  const [selectedPanel, setSelectedPanel] = useState<(typeof PANELS)[number]>(
    preparedStepId ? 'notes' : 'timeline',
  );
  const [isAddingStep, setIsAddingStep] = useState(startsAddingStep);
  const {
    items: steps,
    hasError,
    addItem,
    updateItem,
    removeItem,
  } = useInterviewItems(getInterviewStepsAction, interview.id);

  const handleAddStep = () => {
    setSelectedPanel('timeline');
    setIsAddingStep(true);
  };

  const handleStepCreated = (step: InterviewStepDTO) => {
    addItem(step);
    suggestStatus(step, interview.status);
  };

  return (
    <>
      <InterviewHeader
        interview={interview}
        steps={steps}
        onAddStep={handleAddStep}
      />
      <div className='flex gap-6 border-b bg-card px-5 lg:hidden'>
        {PANELS.map((panel) => (
          <button
            key={panel}
            type='button'
            aria-pressed={selectedPanel === panel}
            onClick={() => setSelectedPanel(panel)}
            className={cn(
              'border-b-2 border-transparent py-3 text-sm text-muted-foreground',
              selectedPanel === panel &&
                'border-primary font-bold text-foreground',
            )}
          >
            {t(panel)}
          </button>
        ))}
      </div>
      <div className='grid flex-1 lg:grid-cols-[1.6fr_1fr_18rem] lg:divide-x'>
        <DetailPanel
          title={t('timeline')}
          isSelected={selectedPanel === 'timeline'}
        >
          <StepsPanel
            interviewId={interview.id}
            interviewStatus={interview.status}
            steps={steps}
            hasError={hasError}
            isAdding={isAddingStep}
            onOpenForm={handleAddStep}
            onCloseForm={() => setIsAddingStep(false)}
            onCreate={handleStepCreated}
            onUpdate={updateItem}
            onDelete={removeItem}
          />
        </DetailPanel>
        <DetailPanel title={t('notes')} isSelected={selectedPanel === 'notes'}>
          <NotesPanel
            interviewId={interview.id}
            steps={steps}
            preparedStepId={preparedStepId}
          />
        </DetailPanel>
        <DetailPanel
          title={t('facts')}
          isSelected={selectedPanel === 'facts'}
          className='bg-card'
        >
          <InterviewFacts interview={interview} steps={steps} />
        </DetailPanel>
      </div>
    </>
  );
}
