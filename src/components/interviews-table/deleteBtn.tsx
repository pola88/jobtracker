import { useCallback } from 'react';

import { deleteInterviewAction } from '@/actions/interviews';
import { useInterviewStore } from '@/stores/interview';

import { DeleteButtonWithConfirm } from '../button/delete-btn';

interface DeleteBtnProps {
  interviewId: string;
  label?: string;
  onDeleted?: () => void;
}

export const DeleteBtn = ({
  interviewId,
  label,
  onDeleted,
}: DeleteBtnProps) => {
  const touch = useInterviewStore((state) => state.touch);

  const handleDelete = useCallback(async () => {
    const result = await deleteInterviewAction(interviewId);
    if (result.success) {
      touch();
      onDeleted?.();
    }
    return result;
  }, [interviewId, touch, onDeleted]);

  return <DeleteButtonWithConfirm onConfirm={handleDelete} label={label} />;
};
