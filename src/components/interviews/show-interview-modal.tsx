'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { useModal } from '@/hooks/use-modal';

import { InterviewDetail } from './interview-detail';
import { SHOW_INTERVIEW_MODAL } from './modal-names';

export const ShowInterviewModal = () => {
  const { modalStatus, toggleModal } = useModal({
    modalName: SHOW_INTERVIEW_MODAL,
  });

  if (!modalStatus.isOpen || !modalStatus.id) return null;

  return (
    <Dialog open={modalStatus.isOpen} onOpenChange={() => toggleModal()}>
      <DialogContent className='max-w-[90%]'>
        <DialogTitle />
        <DialogDescription />
        <InterviewDetail key={modalStatus.id} interviewId={modalStatus.id} />
      </DialogContent>
    </Dialog>
  );
};
