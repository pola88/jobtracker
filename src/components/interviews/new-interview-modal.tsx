'use client';

import { useRef, useState } from 'react';

import { useTranslations } from 'next-intl';

import { createInterviewAction } from '@/actions/interviews';
import { Button } from '@/components/button';
import type { FormRef } from '@/components/form';
import { InterviewForm } from '@/components/forms/interview-form';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useModal } from '@/hooks/use-modal';
import { useInterviewStore } from '@/stores/interview';

import { NEW_INTERVIEW_MODAL } from './modal-names';

export const NewInterviewModal = () => {
  const t = useTranslations();
  const formRef = useRef<FormRef>(null);
  const touch = useInterviewStore((state) => state.touch);
  const [isLoading, setIsLoading] = useState(false);
  const { modalStatus, toggleModal } = useModal({
    modalName: NEW_INTERVIEW_MODAL,
  });

  const submitCallback = (success: boolean) => {
    if (success) {
      touch();
      toggleModal();
    }
    setIsLoading(false);
  };

  const onSubmit = () => {
    setIsLoading(true);
    formRef.current?.submit();
  };

  if (!modalStatus.isOpen) return null;

  return (
    <Dialog open={modalStatus.isOpen} onOpenChange={() => toggleModal()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('interviews.add_application')}</DialogTitle>
          <DialogDescription></DialogDescription>
        </DialogHeader>
        <div className='no-scrollbar -mx-4 max-h-[60vh] overflow-y-auto px-4 pt-4'>
          <InterviewForm
            ref={formRef}
            action={createInterviewAction}
            afterSubmit={submitCallback}
          />
        </div>
        <DialogFooter className='mt-6'>
          <Button isLoading={isLoading} onClick={onSubmit}>
            {t('common.save')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
