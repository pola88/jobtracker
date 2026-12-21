'use client';

import { useId, useState } from 'react';

import { useTranslations } from 'next-intl';

import type { ActionResponse } from '@/actions/interviews';
import { Button } from '@/components/button';
import { InterviewForm } from '@/components/forms/interview-form';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type {
  InterviewDTO,
  InterviewFormDTO,
} from '@/lib/validators/interview';
import { useInterviewStore } from '@/stores/interview';

type InterviewFormDialogProps = {
  title: string;
  description: string;
  /** The application to edit. Without it, the form creates one. */
  interview?: InterviewDTO;
  action: (formData: InterviewFormDTO) => Promise<ActionResponse>;
  onClose: () => void;
};

export const InterviewFormDialog = ({
  title,
  description,
  interview,
  action,
  onClose,
}: InterviewFormDialogProps) => {
  const t = useTranslations('common');
  const formId = useId();
  const touch = useInterviewStore((state) => state.touch);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmitted = (success: boolean) => {
    if (!success) return;
    touch();
    onClose();
  };

  const handleSave = async (formData: InterviewFormDTO) => {
    setIsLoading(true);
    try {
      return await action(formData);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className='no-scrollbar -mx-4 max-h-[60vh] overflow-y-auto px-4 py-1'>
          <InterviewForm
            id={formId}
            interview={interview}
            action={handleSave}
            afterSubmit={handleSubmitted}
          />
        </div>
        <DialogFooter className='gap-2 sm:space-x-0'>
          <Button variant='outline' disabled={isLoading} onClick={onClose}>
            {t('cancel')}
          </Button>
          <Button type='submit' form={formId} isLoading={isLoading}>
            {t('save')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
