import { screen, waitFor } from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import { addInterviewStepAction } from '@/actions/interview-steps';
import type { InterviewStepDTO } from '@/lib/validators/interview-step';
import { renderWithIntl } from '@/test-utils/render';

import { AddStepForm } from './step-form';

jest.mock('@/actions/interview-steps', () => ({
  addInterviewStepAction: jest.fn(),
}));

const STEP: InterviewStepDTO = {
  id: 'clstep0000000000000000001',
  interviewId: 'clint00000000000000000001',
  title: 'Technical interview',
  status: 'scheduled',
  scheduledAt: new Date('2024-03-05T15:00:00.000Z'),
  notes: undefined,
};

describe('adding a step', () => {
  it('reports the created step and closes the form', async () => {
    jest
      .mocked(addInterviewStepAction)
      .mockResolvedValue({ success: true, step: STEP });
    const user = userEvent.setup();
    const onCreate = jest.fn();
    const { container } = renderWithIntl(
      <AddStepForm interviewId={STEP.interviewId} onCreate={onCreate} />,
    );

    await user.click(screen.getByRole('button', { name: /add new step/i }));
    await user.type(
      container.querySelector('input[name="title"]')!,
      STEP.title,
    );
    await user.click(container.querySelector('button[type="submit"]')!);

    await waitFor(() => expect(onCreate).toHaveBeenCalledWith(STEP));
    expect(container.querySelector('form')).not.toBeInTheDocument();
  });
});
