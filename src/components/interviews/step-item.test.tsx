import { fireEvent, screen, waitFor } from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';

import {
  deleteInterviewStepAction,
  updateInterviewStepAction,
} from '@/actions/interview-steps';
import type { InterviewStepDTO } from '@/lib/validators/interview-step';
import { silenceConsoleError } from '@/test-utils/console';
import { renderWithIntl } from '@/test-utils/render';

import { StepItem } from './step-item';

jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));
jest.mock('@/actions/interview-steps', () => ({
  deleteInterviewStepAction: jest.fn(),
  updateInterviewStepAction: jest.fn(),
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

describe('editing a step', () => {
  afterEach(() => jest.restoreAllMocks());

  const openEditor = async (step = STEP) => {
    const user = userEvent.setup();
    renderWithIntl(<StepItem step={step} onDelete={jest.fn()} />);
    const reopen = () => user.click(screen.getAllByRole('button')[0]);
    await reopen();
    return { user, reopen };
  };

  const getTitleInput = () =>
    screen.getByPlaceholderText('Technical, HR, etc..');

  const saveTitle = async (
    user: ReturnType<typeof userEvent.setup>,
    title: string,
  ) => {
    await user.clear(getTitleInput());
    await user.type(getTitleInput(), title);
    await user.click(screen.getByRole('button', { name: 'Save' }));
  };

  it('opens the form with the current values', async () => {
    await openEditor({ ...STEP, notes: 'Bring laptop' });

    expect(getTitleInput()).toHaveValue(STEP.title);
    expect(screen.getByDisplayValue('Bring laptop')).toBeVisible();
    expect(screen.getByRole('combobox')).toHaveTextContent('Scheduled');
    expect(screen.getByText('March 5th, 2024')).toBeVisible();
  });

  it('closes the form and shows the saved values, also when edited twice', async () => {
    jest
      .mocked(updateInterviewStepAction)
      .mockImplementation(async (_interviewId, _stepId, data) => ({
        success: true,
        step: { ...STEP, ...data },
      }));
    const { user, reopen } = await openEditor();

    await saveTitle(user, 'System design');
    expect(
      await screen.findByRole('heading', { name: 'System design' }),
    ).toBeVisible();
    expect(updateInterviewStepAction).toHaveBeenCalledWith(
      STEP.interviewId,
      STEP.id,
      expect.objectContaining({
        title: 'System design',
        status: STEP.status,
        scheduledAt: STEP.scheduledAt,
      }),
    );

    await reopen();
    expect(getTitleInput()).toHaveValue('System design');
    await saveTitle(user, 'Final round');
    expect(
      await screen.findByRole('heading', { name: 'Final round' }),
    ).toBeVisible();
  });

  it('saves another time on the same day', async () => {
    const { user } = await openEditor();

    fireEvent.change(screen.getByLabelText('Time'), {
      target: { value: '18:45' },
    });
    await user.click(screen.getByRole('button', { name: 'Save' }));

    const scheduledAt = new Date(STEP.scheduledAt!);
    scheduledAt.setHours(18, 45);
    await waitFor(() =>
      expect(updateInterviewStepAction).toHaveBeenCalledWith(
        STEP.interviewId,
        STEP.id,
        expect.objectContaining({ scheduledAt }),
      ),
    );
  });

  it('keeps the form open and shows the reason when saving fails', async () => {
    jest.mocked(updateInterviewStepAction).mockResolvedValue({
      success: false,
      message: 'action_errors.step_not_found',
    });
    const { user } = await openEditor();

    await saveTitle(user, 'System design');

    expect(await screen.findByText('Step not found')).toBeVisible();
    expect(getTitleInput()).toHaveValue('System design');
  });

  it('keeps the form open and shows an error when the request is rejected', async () => {
    silenceConsoleError();
    jest
      .mocked(updateInterviewStepAction)
      .mockRejectedValue(new Error('offline'));
    const { user } = await openEditor();

    await saveTitle(user, 'System design');

    expect(
      await screen.findByText('Could not save the change. Please try again.'),
    ).toBeVisible();
    expect(getTitleInput()).toHaveValue('System design');
  });

  it('discards the changes on cancel', async () => {
    const { user, reopen } = await openEditor();
    await user.type(getTitleInput(), ' changed');

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.getByRole('heading', { name: STEP.title })).toBeVisible();
    expect(updateInterviewStepAction).not.toHaveBeenCalled();
    await reopen();
    expect(getTitleInput()).toHaveValue(STEP.title);
  });

  it('saves a step without a date and keeps it empty', async () => {
    const step = { ...STEP, scheduledAt: null };
    jest
      .mocked(updateInterviewStepAction)
      .mockResolvedValue({ success: true, step });
    const { user } = await openEditor(step);
    expect(screen.getByText('Pick a date')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('heading')).toHaveTextContent(STEP.title);
    expect(updateInterviewStepAction).toHaveBeenCalledWith(
      STEP.interviewId,
      STEP.id,
      expect.objectContaining({ scheduledAt: null }),
    );
  });
});

describe('showing a step', () => {
  it('uses the active locale for its texts and dates', () => {
    renderWithIntl(<StepItem step={STEP} onDelete={jest.fn()} />, 'es');

    expect(screen.getByText('Programado')).toBeVisible();
    expect(screen.getByText('mar, 05 mar 2024')).toBeVisible();
    expect(screen.getByText('Sin notas')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Editar' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Eliminar' })).toBeVisible();
  });
});
