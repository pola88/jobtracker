import { screen } from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';

import { deleteInterviewStepAction } from '@/actions/interview-steps';
import type { InterviewStepDTO } from '@/lib/validators/interview-step';
import { renderWithIntl } from '@/test-utils/render';

import { StepItem } from './step-item';

jest.mock('sonner', () => ({ toast: { error: jest.fn() } }));
jest.mock('@/actions/interview-steps', () => ({
  deleteInterviewStepAction: jest.fn(),
}));

const STEP: InterviewStepDTO = {
  id: 'clstep0000000000000000001',
  interviewId: 'clint00000000000000000001',
  title: 'Technical interview',
  status: 'scheduled',
  scheduledAt: new Date('2024-03-05T15:00:00.000Z'),
  notes: undefined,
};

const confirmDelete = async () => {
  const user = userEvent.setup();
  const onDelete = jest.fn();
  renderWithIntl(<StepItem step={STEP} onDelete={onDelete} />);
  const [, deleteButton] = screen.getAllByRole('button');
  await user.click(deleteButton);
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  return onDelete;
};

describe('deleting a step', () => {
  it('removes the step after a successful delete', async () => {
    jest.mocked(deleteInterviewStepAction).mockResolvedValue({ success: true });

    expect(await confirmDelete()).toHaveBeenCalledWith(STEP.id);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('keeps the step and shows an error toast when the delete fails', async () => {
    jest
      .mocked(deleteInterviewStepAction)
      .mockResolvedValue({ success: false });

    expect(await confirmDelete()).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledTimes(1);
  });
});
