import type { InterviewStatus } from '@prisma/client';
import { useTranslations } from 'next-intl';

import { updateInterviewStepAction } from '@/actions/interview-steps';
import { Checkbox } from '@/components/ui/checkbox';
import type {
  InterviewStepDTO,
  InterviewStepStatus,
} from '@/lib/validators/interview-step';

import { ActionDialog } from '../../action-dialog';
import { ChoiceGroup } from '../../choice-group';
import { useStatusSuggestion } from '../use-status-suggestion';
import { NotesField } from './notes-field';

const STEP_RESULTS = ['passed', 'waiting', 'failed'] as const;
const OFFER_RESULTS = ['passed', 'failed'] as const;

type StepResultDialogProps = {
  step: InterviewStepDTO;
  interviewStatus: InterviewStatus;
  description: string;
  onSaved?: (step: InterviewStepDTO) => void;
  /** Called when the user also wants to add the next step. */
  onAddNext: () => void;
};

export const StepResultDialog = ({
  step,
  interviewStatus,
  description,
  onSaved,
  onAddNext,
}: StepResultDialogProps) => {
  const t = useTranslations('dialogs.result');
  const suggestStatus = useStatusSuggestion();
  const isOffer = step.type === 'offer';
  const texts = isOffer ? 'offer' : 'step';

  const handleSubmit = async (formData: FormData) => {
    const { id, interviewId, ...data } = step;
    const result = await updateInterviewStepAction(interviewId, id, {
      ...data,
      status: formData.get('status') as InterviewStepStatus,
      notes: String(formData.get('notes')),
    });
    if (result.success && result.step) {
      onSaved?.(result.step);
      suggestStatus(result.step, interviewStatus);
      if (formData.has('addNext')) onAddNext();
    }
    return result;
  };

  return (
    <ActionDialog
      triggerLabel={t(`${texts}.trigger`)}
      triggerVariant={isOffer ? 'default' : 'outline'}
      title={t(`${texts}.trigger`)}
      description={description}
      submitLabel={t('submit')}
      onSubmit={handleSubmit}
    >
      <ChoiceGroup
        name='status'
        label={t(`${texts}.question`)}
        options={
          isOffer
            ? OFFER_RESULTS.map((value) => ({
                value,
                label: t(`offer.values.${value}`),
              }))
            : STEP_RESULTS.map((value) => ({
                value,
                label: t(`step.values.${value}`),
              }))
        }
      />
      <NotesField label={t('notes')} defaultValue={step.notes} />
      {!isOffer && (
        <label className='flex items-center gap-2 text-sm'>
          <Checkbox name='addNext' />
          {t('add_next')}
        </label>
      )}
    </ActionDialog>
  );
};
