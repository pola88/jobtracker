'use client';

import { useTranslations } from 'next-intl';

import { createInterviewAction } from '@/actions/interviews';
import { useModal } from '@/hooks/use-modal';

import { InterviewFormDialog } from './interview-form-dialog';
import { NEW_INTERVIEW_MODAL } from './modal-names';

export const NewInterviewModal = () => {
  const t = useTranslations('interviews');
  const { modalStatus, toggleModal } = useModal({
    modalName: NEW_INTERVIEW_MODAL,
  });

  if (!modalStatus.isOpen) return null;

  return (
    <InterviewFormDialog
      title={t('add_application')}
      description={t('add_description')}
      action={createInterviewAction}
      onClose={() => toggleModal()}
    />
  );
};
