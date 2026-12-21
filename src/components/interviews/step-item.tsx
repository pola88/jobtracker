import { useState } from 'react';

import type { InterviewStatus } from '@prisma/client';
import { useLocale, useTranslations } from 'next-intl';

import {
  deleteInterviewStepAction,
  updateInterviewStepAction,
} from '@/actions/interview-steps';
import { InterviewStepForm } from '@/components/forms/interview-step';
import { Badge } from '@/components/ui/badge';
import { formatDayAndTime, isPast } from '@/lib/helpers/date';
import { isPending } from '@/lib/helpers/steps';
import { InterviewStepDTO } from '@/lib/validators/interview-step';

import { DeleteButtonWithConfirm } from '../button/delete-btn';
import { EditButton } from '../button/edit-btn';
import { StepResultDialog } from './dialogs/step-result-dialog';
import { StepStatusBadge } from './step-status-badge';

type StepItemProps = {
  step: InterviewStepDTO;
  interviewStatus: InterviewStatus;
  onAddNext: () => void;
  onUpdate: (step: InterviewStepDTO) => void;
  onDelete: (stepId: string) => void;
};

export function StepItem({
  step,
  interviewStatus,
  onAddNext,
  onUpdate,
  onDelete,
}: StepItemProps) {
  const t = useTranslations('common');
  const locale = useLocale();
  const [editMode, setEditMode] = useState(false);
  const { type, title, status, scheduledAt, notes } = step;

  const handleDelete = async () => {
    const result = await deleteInterviewStepAction({
      stepId: step.id,
      interviewId: step.interviewId,
    });
    if (result.success) onDelete(step.id);
    return result;
  };

  const handleSaved = (savedStep: InterviewStepDTO) => {
    onUpdate(savedStep);
    setEditMode(false);
  };

  if (editMode) {
    return (
      <article className='panel p-4'>
        <InterviewStepForm
          action={(data) =>
            updateInterviewStepAction(step.interviewId, step.id, data)
          }
          defaultValues={{
            type,
            title,
            status,
            scheduledAt,
            notes: notes ?? '',
          }}
          submitLabel={t('save')}
          onCancel={() => setEditMode(false)}
          onSuccess={handleSaved}
        />
      </article>
    );
  }

  // The date says more than "Scheduled", and needs attention once it passed.
  const scheduledFor = status === 'scheduled' ? scheduledAt : null;

  return (
    <article className='panel reveal-group flex flex-col gap-1.5 p-4'>
      <div className='flex items-start gap-2'>
        <h3 className='min-w-0 flex-1 font-semibold wrap-anywhere'>{title}</h3>
        <div className='reveal-on-hover -my-1 flex shrink-0'>
          <EditButton onClick={() => setEditMode(true)} />
          <DeleteButtonWithConfirm onConfirm={handleDelete} />
        </div>
        {scheduledFor ? (
          <Badge
            variant={isPast(scheduledFor) ? 'warning' : 'info'}
            className='shrink-0'
          >
            <span className='inline-block first-letter:uppercase'>
              {formatDayAndTime(scheduledFor, locale)}
            </span>
          </Badge>
        ) : (
          <StepStatusBadge status={status} />
        )}
      </div>
      {scheduledAt && !scheduledFor && (
        <p className='text-sm text-muted-foreground first-letter:uppercase'>
          {formatDayAndTime(scheduledAt, locale)}
        </p>
      )}
      {notes && (
        <p className='text-sm whitespace-pre-line text-muted-foreground wrap-anywhere'>
          {notes}
        </p>
      )}
      {isPending(step) && type !== 'follow_up' && (
        <div className='mt-1'>
          <StepResultDialog
            step={step}
            interviewStatus={interviewStatus}
            description={title}
            onSaved={onUpdate}
            onAddNext={onAddNext}
          />
        </div>
      )}
    </article>
  );
}
