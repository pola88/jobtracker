'use client';

import { useState } from 'react';

import { useTranslations } from 'next-intl';

import { getInterviewStepsAction } from '@/actions/interviews';
import { cn } from '@/lib/utils';
import { InterviewDTO } from '@/lib/validators/interview';

import { DetailPanel } from './detail-panel';
import { InterviewFacts } from './interview-facts';
import { InterviewHeader } from './interview-header';
import { NotesPanel } from './notes-panel';
import { StepsPanel } from './steps-panel';
import { useInterviewItems } from './use-interview-items';

const PANELS = ['timeline', 'notes', 'facts'] as const;

type InterviewDetailProps = {
  interview: InterviewDTO;
};

export function InterviewDetail({ interview }: InterviewDetailProps) {
  const t = useTranslations('interview.detail');
  const [selectedPanel, setSelectedPanel] =
    useState<(typeof PANELS)[number]>('timeline');
  const [isAddingStep, setIsAddingStep] = useState(false);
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
            steps={steps}
            hasError={hasError}
            isAdding={isAddingStep}
            onCloseForm={() => setIsAddingStep(false)}
            onCreate={addItem}
            onUpdate={updateItem}
            onDelete={removeItem}
          />
        </DetailPanel>
        <DetailPanel title={t('notes')} isSelected={selectedPanel === 'notes'}>
          <NotesPanel interviewId={interview.id} />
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
