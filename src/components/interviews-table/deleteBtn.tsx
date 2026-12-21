import { useCallback } from 'react';

import { deleteInterviewAction } from '@/actions/interviews';
import { useInterviewStore } from '@/stores/interview';

import { DeleteButtonWithConfirm } from '../button/delete-btn';

interface DeleteBtnProps {
  interviewId: string;
}

export const DeleteBtn = ({ interviewId }: DeleteBtnProps) => {
  const touch = useInterviewStore((state) => state.touch);

  const handleDelete = useCallback(async () => {
    const result = await deleteInterviewAction(interviewId);
    if (result.success) touch();
    return result;
  }, [interviewId, touch]);

  return <DeleteButtonWithConfirm onConfirm={handleDelete} />;
};
