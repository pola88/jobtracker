import { screen } from '@testing-library/react';

import { InterviewStatus as InterviewStatusEnum } from '@prisma/client';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';

import { updateInterviewStatusAction } from '@/actions/interviews';
import { useInterviewStore } from '@/stores/interview';
import { renderWithIntl } from '@/test-utils/render';

import { InterviewStatus, InterviewStatusBadge } from './interview-status';

jest.mock('sonner', () => ({ toast: { error: jest.fn() } }));
jest.mock('@/actions/interviews', () => ({
  updateInterviewStatusAction: jest.fn(),
}));

const selectRejected = async () => {
  const user = userEvent.setup();
  renderWithIntl(
    <InterviewStatus interviewId='interview-id' status='active' />,
  );
  await user.click(screen.getByRole('button'));
  await user.click(screen.getByRole('menuitemradio', { name: 'Rejected' }));
};

describe('InterviewStatus', () => {
  beforeEach(() => useInterviewStore.setState({ updatedAt: 0 }));

  it('shows the new status after a successful update', async () => {
    jest
      .mocked(updateInterviewStatusAction)
      .mockResolvedValue({ success: true });

    await selectRejected();

    expect(updateInterviewStatusAction).toHaveBeenCalledWith(
      'interview-id',
      'rejected',
    );
    expect(await screen.findByRole('button')).toHaveTextContent('Rejected');
    // The table refetches when the store changes. Metrics are refreshed by the
    // action's updateTag.
    expect(useInterviewStore.getState().updatedAt).toBeGreaterThan(0);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('keeps the current status and shows an error toast when the update fails', async () => {
    jest
      .mocked(updateInterviewStatusAction)
      .mockResolvedValue({ success: false });

    await selectRejected();

    expect(await screen.findByRole('button')).toHaveTextContent('Active');
    expect(useInterviewStore.getState().updatedAt).toBe(0);
    expect(toast.error).toHaveBeenCalledWith(
      'Could not save the change. Please try again.',
      expect.anything(),
    );
  });
});

describe('InterviewStatusBadge', () => {
  it('shows the status in Spanish', () => {
    renderWithIntl(<InterviewStatusBadge status='rejected' />, 'es');

    expect(screen.getByText('Rechazado')).toBeVisible();
  });

  it('shows an unknown status as it is instead of crashing', () => {
    const unknownStatus = 'archived' as InterviewStatusEnum;

    renderWithIntl(<InterviewStatusBadge status={unknownStatus} />);

    expect(screen.getByText('archived')).toBeVisible();
  });
});
