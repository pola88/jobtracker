'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/button';
import { useModal } from '@/hooks/use-modal';

import { NEW_INTERVIEW_MODAL } from './modal-names';

export const AddApplicationBtn = () => {
  const t = useTranslations('interviews');
  const { toggleModal } = useModal({
    modalName: NEW_INTERVIEW_MODAL,
  });

  return <Button onClick={() => toggleModal()}>{t('add_application')}</Button>;
};
