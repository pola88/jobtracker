import { screen } from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';

import { deleteInterviewAction } from '@/actions/interviews';
import { useInterviewStore } from '@/stores/interview';
import { renderWithIntl } from '@/test-utils/render';

import { DeleteBtn } from './deleteBtn';

jest.mock('sonner', () => ({ toast: { error: jest.fn() } }));
jest.mock('@/actions/interviews', () => ({ deleteInterviewAction: jest.fn() }));

const confirmDelete = async () => {
  const user = userEvent.setup();
  renderWithIntl(<DeleteBtn interviewId='interview-id' />);
  await user.click(screen.getByRole('button'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));
};

beforeEach(() => {
  useInterviewStore.setState({ updatedAt: 0 });
});

describe('DeleteBtn', () => {
  it('refreshes the table after a successful delete', async () => {
    jest.mocked(deleteInterviewAction).mockResolvedValue({ success: true });

    await confirmDelete();

    expect(deleteInterviewAction).toHaveBeenCalledWith('interview-id');
    expect(useInterviewStore.getState().updatedAt).toBeGreaterThan(0);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('does not refresh the table and shows an error toast when the delete fails', async () => {
    jest.mocked(deleteInterviewAction).mockResolvedValue({ success: false });

    await confirmDelete();

    expect(useInterviewStore.getState().updatedAt).toBe(0);
    expect(toast.error).toHaveBeenCalledTimes(1);
  });
});
