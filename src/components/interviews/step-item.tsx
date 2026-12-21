'use client';

import { Calendar, Clock, FileText } from 'lucide-react';
import { useState } from 'react';

import { useLocale, useTranslations } from 'next-intl';

import {
  deleteInterviewStepAction,
  updateInterviewStepAction,
} from '@/actions/interview-steps';
import { InterviewStepForm } from '@/components/forms/interview-step';
import { MEDIUM_DATE_FORMAT, formatDate } from '@/lib/helpers/date';
import { InterviewStepDTO } from '@/lib/validators/interview-step';

import { DeleteButtonWithConfirm } from '../button/delete-btn';
import { EditButton } from '../button/edit-btn';
import { StepStatusBadge } from './step-status-badge';

const SCHEDULED_DAY_FORMAT: Intl.DateTimeFormatOptions = {
  ...MEDIUM_DATE_FORMAT,
  weekday: 'short',
};

type StepItemProps = {
  step: InterviewStepDTO;
  onDelete: (stepId: string) => void;
};

export function StepItem({ step, onDelete }: StepItemProps) {
  const t = useTranslations();
  const locale = useLocale();
  const [editMode, setEditMode] = useState(false);
  const [currentStep, setCurrentStep] = useState(step);
  const { title, status, scheduledAt, notes } = currentStep;

  const handleDelete = async () => {
    const result = await deleteInterviewStepAction({
      stepId: step.id,
      interviewId: step.interviewId,
    });
    if (result.success) onDelete(step.id);
    return result;
  };

  const handleSaved = (savedStep: InterviewStepDTO) => {
    setCurrentStep(savedStep);
    setEditMode(false);
  };

  if (editMode) {
    return (
      <article className='rounded-2xl border border-border/60 bg-card/80 p-4 shadow-xs'>
        <InterviewStepForm
          action={(data) =>
            updateInterviewStepAction(step.interviewId, step.id, data)
          }
          defaultValues={{ title, status, scheduledAt, notes: notes ?? '' }}
          submitLabel={t('common.save')}
          onCancel={() => setEditMode(false)}
          onSuccess={handleSaved}
        />
      </article>
    );
  }

  return (
    <article className='rounded-2xl border border-border/60 bg-card/80 p-4 shadow-xs space-y-3 group/interview-note relative'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div>
          <h4 className='text-base font-semibold text-gray-900 mb-1'>
            {title}
          </h4>
          <StepStatusBadge status={status} />
        </div>
        <div className='flex gap-1 group-hover/interview-note:visible invisible absolute right-1 top-1'>
          <EditButton onClick={() => setEditMode(true)} />
          <DeleteButtonWithConfirm onConfirm={handleDelete} />
        </div>
      </div>
      <div className='flex flex-col gap-2 text-sm text-muted-foreground'>
        {scheduledAt && (
          <>
            <div className='flex gap-2 items-center'>
              <Calendar className='h-4 w-4 text-gray-400' />
              {formatDate(scheduledAt, SCHEDULED_DAY_FORMAT, locale)}
            </div>

            <div className='flex gap-2 items-center'>
              <Clock className='h-4 w-4 text-gray-400' />
              {formatDate(scheduledAt, 'HH:mm', locale)}
            </div>
          </>
        )}
      </div>
      <hr />
      <div className='flex gap-2'>
        <div className='pt-0.5'>
          <FileText className='h-4 w-4 text-gray-400' />
        </div>
        <p className='text-sm text-muted-foreground whitespace-pre-line '>
          {notes || t('interview-step.no_notes')}
        </p>
      </div>
    </article>
  );
}
