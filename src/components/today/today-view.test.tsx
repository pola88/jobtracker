import { screen, waitFor, within } from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { usePathname } from 'next/navigation';
import { toast } from 'sonner';

import {
  addInterviewStepAction,
  updateInterviewStepAction,
} from '@/actions/interview-steps';
import { updateInterviewStatusAction } from '@/actions/interviews';
import { getFunnel } from '@/lib/helpers/funnel';
import { mapInterviewStepToDTO } from '@/lib/validators/interview-step';
import type {
  AgendaItemDTO,
  StalledInterviewDTO,
} from '@/lib/validators/today';
import { mockRouter } from '@/test-utils/navigation';
import { buildInterviewStepRecord } from '@/test-utils/prisma-fixtures';
import { renderWithIntl } from '@/test-utils/render';

import { TodayView } from './today-view';

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  useRouter: jest.fn(),
  usePathname: jest.fn(),
}));
jest.mock('sonner', () => ({
  toast: Object.assign(jest.fn(), { success: jest.fn(), error: jest.fn() }),
}));
jest.mock('@/actions/interview-steps', () => ({
  addInterviewStepAction: jest.fn(),
  updateInterviewStepAction: jest.fn(),
}));
jest.mock('@/actions/interviews', () => ({
  updateInterviewStatusAction: jest.fn(),
}));

const daysFromToday = (days: number) =>
  new Date(Date.now() + days * 86_400_000);

const buildAgendaItem = (
  days: number,
  step: Partial<AgendaItemDTO['step']> = {},
): AgendaItemDTO => ({
  step: {
    ...mapInterviewStepToDTO(buildInterviewStepRecord()),
    scheduledAt: daysFromToday(days),
    ...step,
  },
  interview: {
    id: 'interview-id',
    company: 'Acme',
    position: 'Engineer',
    status: 'active',
  },
  position: 2,
  totalSteps: 3,
});

const buildStalled = (
  overrides: Partial<StalledInterviewDTO> = {},
): StalledInterviewDTO => ({
  id: 'stalled-id',
  company: 'Globant',
  position: null,
  status: 'active',
  updatedAt: daysFromToday(-15),
  hasUnansweredFollowUp: false,
  ...overrides,
});

const renderToday = (
  agenda: AgendaItemDTO[] = [],
  stalled: StalledInterviewDTO[] = [],
) => {
  renderWithIntl(
    <TodayView today={{ agenda, stalled, funnel: getFunnel([]) }} />,
  );
  return userEvent.setup();
};

const button = (name: string) => screen.getByRole('button', { name });

let router: ReturnType<typeof mockRouter>;

beforeEach(() => {
  router = mockRouter();
  jest.mocked(usePathname).mockReturnValue('/en/today');
});

describe('next steps', () => {
  it('links an upcoming step to its preparation note', () => {
    const item = buildAgendaItem(2);
    renderToday([item]);

    expect(screen.getByText(/Engineer · Step 2 of 3/)).toBeVisible();
    expect(screen.getByRole('link', { name: 'Prepare' })).toHaveAttribute(
      'href',
      `/en/interviews/interview-id?prepare=${item.step.id}`,
    );
  });

  it('saves the result of a step that passed and suggests a status', async () => {
    const { step } = buildAgendaItem(-1, { notes: 'With Laura' });
    jest.mocked(updateInterviewStepAction).mockResolvedValue({
      success: true,
      step: { ...step, status: 'failed' },
    });
    const user = renderToday([buildAgendaItem(-1, step)]);

    await user.click(button('Set result'));
    expect(screen.getByLabelText(/Impressions/)).toHaveValue('With Laura');
    await user.click(screen.getByRole('radio', { name: /move forward/ }));
    await user.click(
      screen.getByRole('checkbox', { name: /Add the next step/ }),
    );
    await user.click(button('Save result'));

    await waitFor(() =>
      expect(updateInterviewStepAction).toHaveBeenCalledWith(
        step.interviewId,
        step.id,
        {
          type: 'interview',
          title: step.title,
          scheduledAt: step.scheduledAt,
          status: 'failed',
          notes: 'With Laura',
        },
      ),
    );
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    expect(router.push).toHaveBeenCalledWith(
      '/en/interviews/interview-id?add=step',
    );
    expect(toast).toHaveBeenCalledWith(
      'Change the status to “Rejected”?',
      expect.anything(),
    );
    // Nothing changes until the user accepts.
    expect(updateInterviewStatusAction).not.toHaveBeenCalled();
  });

  it('asks for the answer to an offer', async () => {
    const user = renderToday([buildAgendaItem(3, { type: 'offer' })]);
    await user.click(button('Respond'));

    expect(screen.getAllByRole('radio')).toHaveLength(2);
    expect(screen.getByRole('radio', { name: 'I accepted it' })).toBeVisible();
  });
});

describe('stalled applications', () => {
  it('records a follow-up', async () => {
    jest.mocked(addInterviewStepAction).mockResolvedValue({ success: true });
    const user = renderToday([], [buildStalled()]);

    await user.click(button('Follow up'));
    await user.click(screen.getByRole('radio', { name: 'Email' }));
    await user.click(button('Save follow-up'));

    await waitFor(() =>
      expect(addInterviewStepAction).toHaveBeenCalledWith('stalled-id', {
        type: 'follow_up',
        status: 'waiting',
        title: 'Follow-up · Email',
        scheduledAt: expect.any(Date),
        notes: '',
      }),
    );
  });

  it('keeps the dialog open with the error when it fails', async () => {
    jest.mocked(updateInterviewStatusAction).mockResolvedValue({
      success: false,
      message: 'action_errors.interview_not_found',
    });
    const user = renderToday(
      [],
      [buildStalled({ hasUnansweredFollowUp: true })],
    );

    await user.click(button('Mark as ghosted'));
    const dialog = within(screen.getByRole('dialog'));
    await user.click(dialog.getByRole('button', { name: 'Mark as ghosted' }));

    expect(await dialog.findByRole('alert')).toHaveTextContent(
      'Interview not found',
    );
    expect(updateInterviewStatusAction).toHaveBeenCalledWith(
      'stalled-id',
      'ghosted',
    );
  });

  it('shows five and the rest on demand', async () => {
    const stalled = Array.from({ length: 7 }, (_, index) =>
      buildStalled({ id: `id-${index}` }),
    );
    const user = renderToday([], stalled);
    expect(screen.getAllByRole('link', { name: 'Globant' })).toHaveLength(5);

    await user.click(button('Show 2 more'));
    expect(screen.getAllByRole('link', { name: 'Globant' })).toHaveLength(7);
  });
});

it('searches in the list of applications', async () => {
  const user = renderToday();
  await user.type(screen.getByRole('searchbox'), 'r&d{Enter}');

  expect(router.push).toHaveBeenCalledWith('/en/interviews?q=r%26d');
});
