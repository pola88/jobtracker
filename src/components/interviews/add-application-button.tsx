'use client';

import { Plus } from 'lucide-react';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/button';
import { useModal } from '@/hooks/use-modal';

import { NEW_INTERVIEW_MODAL } from './modal-names';

type AddApplicationBtnProps = {
  /** Round button with only the icon, for the mobile bar. */
  compact?: boolean;
};

export const AddApplicationBtn = ({ compact }: AddApplicationBtnProps) => {
  const t = useTranslations('interviews');
  const { toggleModal } = useModal({
    modalName: NEW_INTERVIEW_MODAL,
  });

  if (compact) {
    return (
      <Button
        aria-label={t('add_application')}
        onClick={() => toggleModal()}
        className='-mt-7 size-13 rounded-full p-0 shadow-lg [&_svg]:size-6'
      >
        <Plus />
      </Button>
    );
  }

  return (
    <Button onClick={() => toggleModal()}>
      <Plus />
      {t('add_application')}
    </Button>
  );
};
