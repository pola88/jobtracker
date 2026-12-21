import { useTranslations } from 'next-intl';

import { addInterviewStepAction } from '@/actions/interview-steps';
import { STALE_AFTER_DAYS } from '@/lib/helpers/interviews';

import { ChoiceGroup } from '../../choice-group';
import { ActionDialog } from './action-dialog';
import { NotesField } from './notes-field';

const CHANNELS = ['linkedin', 'email', 'other'] as const;

type FollowUpDialogProps = {
  interviewId: string;
  description: string;
};

/** Records that the user wrote to the company again. It doesn't send anything. */
export const FollowUpDialog = ({
  interviewId,
  description,
}: FollowUpDialogProps) => {
  const t = useTranslations('dialogs.follow_up');

  const handleSubmit = (formData: FormData) =>
    addInterviewStepAction(interviewId, {
      type: 'follow_up',
      status: 'waiting',
      title: `${t('step_title')} · ${formData.get('channel')}`,
      scheduledAt: new Date(),
      notes: String(formData.get('notes')),
    });

  return (
    <ActionDialog
      triggerLabel={t('trigger')}
      title={t('trigger')}
      description={description}
      submitLabel={t('submit')}
      onSubmit={handleSubmit}
    >
      <ChoiceGroup
        name='channel'
        label={t('channel')}
        options={CHANNELS.map((channel) => ({
          value: t(`channels.${channel}`),
          label: t(`channels.${channel}`),
        }))}
      />
      <NotesField label={t('notes')} />
      <p className='text-sm text-muted-foreground'>
        {t('explanation', { days: STALE_AFTER_DAYS })}
      </p>
    </ActionDialog>
  );
};
