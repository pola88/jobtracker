import { act, screen, within } from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { usePathname } from 'next/navigation';

import { addInterviewNoteAction } from '@/actions/interview-notes';
import {
  addInterviewStepAction,
  updateInterviewStepAction,
} from '@/actions/interview-steps';
import {
  getInterviewNotesAction,
  getInterviewStepsAction,
} from '@/actions/interviews';
import { mapInterviewToDTO } from '@/lib/validators/interview';
import { mapInterviewNoteToDTO } from '@/lib/validators/interview-note';
import { mapInterviewStepToDTO } from '@/lib/validators/interview-step';
import { silenceConsoleError } from '@/test-utils/console';
import { mockRouter } from '@/test-utils/navigation';
import {
  buildInterviewNoteRecord,
  buildInterviewRecord,
  buildInterviewStepRecord,
} from '@/test-utils/prisma-fixtures';
import { renderWithIntl } from '@/test-utils/render';

import { InterviewDetail } from './interview-detail';

jest.mock('next/navigation');
jest.mock('@/actions/interviews', () => ({
  getInterviewNotesAction: jest.fn(),
  getInterviewStepsAction: jest.fn(),
  updateInterviewStatusAction: jest.fn(),
}));
jest.mock('@/actions/interview-notes', () => ({
  addInterviewNoteAction: jest.fn(),
}));
jest.mock('@/actions/interview-steps', () => ({
  addInterviewStepAction: jest.fn(),
  updateInterviewStepAction: jest.fn(),
}));

const INTERVIEW = mapInterviewToDTO(buildInterviewRecord());
const NOTE = mapInterviewNoteToDTO(buildInterviewNoteRecord());
const PASSED = mapInterviewStepToDTO(
  buildInterviewStepRecord({
    id: 'passed',
    title: 'Screening',
    status: 'passed',
    scheduledAt: new Date(2024, 2, 1, 10),
  }),
);
const PENDING = mapInterviewStepToDTO(
  buildInterviewStepRecord({ id: 'pending', scheduledAt: null }),
);
const LOAD_ERROR = 'Could not load it. Please try again.';

const renderDetail = async (locale?: 'en' | 'es', interview = INTERVIEW) =>
  act(async () => {
    renderWithIntl(<InterviewDetail interview={interview} />, locale);
  });

const panel = (name: string) =>
  within(screen.getByRole('region', { name, hidden: true }));

beforeEach(() => {
  mockRouter();
  jest.mocked(usePathname).mockReturnValue('/en/interviews/1');
  jest.mocked(getInterviewNotesAction).mockResolvedValue([NOTE]);
  jest.mocked(getInterviewStepsAction).mockResolvedValue([PENDING, PASSED]);
});
afterEach(() => jest.restoreAllMocks());

describe('InterviewDetail', () => {
  it('shows the application with its steps, notes and details', async () => {
    await renderDetail();

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Acme');
    expect(screen.getByText('Applied on March 1, 2024')).toBeVisible();
    expect(screen.getByRole('link', { name: 'View posting' })).toHaveAttribute(
      'href',
      INTERVIEW.link,
    );
    expect(screen.getByText('Step 2 of 2 · Technical interview')).toBeVisible();
    expect(panel('Process').getByText('Screening')).toBeVisible();
    expect(panel('Notes').getByText(NOTE.content)).toBeVisible();
    expect(panel('Details').getByText('USD 50,001 – 70,000')).toBeVisible();
    expect(panel('Details').getByText('Jane')).toBeVisible();
  });

  it('uses the active locale and links back to its list', async () => {
    await renderDetail('es');

    expect(screen.getByText('Postulado el 1 de marzo de 2024')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Postulaciones' })).toHaveAttribute(
      'href',
      '/es/interviews',
    );
  });

  it('leaves out what the application does not have', async () => {
    jest.mocked(getInterviewStepsAction).mockResolvedValue([]);
    await renderDetail('en', {
      ...INTERVIEW,
      link: null,
      recruiter: null,
      compensationLower: undefined,
      compensationUpper: undefined,
    });

    expect(screen.queryByText('View posting')).not.toBeInTheDocument();
    expect(screen.queryByText('Contact')).not.toBeInTheDocument();
    expect(screen.getByText('Not set')).toBeVisible();
    expect(screen.getByText(/No steps yet/)).toBeVisible();
    expect(screen.queryByText(/Step \d of/)).not.toBeInTheDocument();
  });

  it('adds a step from the header and updates the progress', async () => {
    jest.mocked(addInterviewStepAction).mockResolvedValue({
      success: true,
      step: { ...PENDING, id: 'new', title: 'Offer' },
    });
    const user = userEvent.setup();
    await renderDetail();

    // On small screens the form is in a panel that may be hidden.
    await user.click(screen.getByRole('button', { name: 'Notes' }));
    await user.click(screen.getByRole('button', { name: 'Add step' }));
    expect(screen.getByRole('button', { name: 'Process' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const steps = panel('Process');
    await user.type(
      steps.getByPlaceholderText('Technical, HR, etc..'),
      'Offer',
    );
    await user.click(steps.getByRole('button', { name: /add/i }));

    expect(await steps.findByRole('heading', { name: 'Offer' })).toBeVisible();
    expect(screen.getByText(/^Step 2 of 3/)).toBeVisible();
    expect(
      steps.queryByPlaceholderText('Technical, HR, etc..'),
    ).not.toBeInTheDocument();
  });

  it('updates the progress when a step gets its result', async () => {
    jest.mocked(updateInterviewStepAction).mockResolvedValue({
      success: true,
      step: { ...PENDING, status: 'passed' },
    });
    const user = userEvent.setup();
    await renderDetail();

    const steps = panel('Process');
    await user.click(steps.getAllByRole('button', { name: 'Edit' })[0]);
    await user.click(steps.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('2 steps completed')).toBeVisible();
  });

  it.each([
    ['Process', 'Notes', getInterviewStepsAction],
    ['Notes', 'Process', getInterviewNotesAction],
  ])(
    'shows an error only in %s when it fails to load',
    async (failedPanel, workingPanel, action) => {
      silenceConsoleError();
      jest.mocked(action).mockRejectedValue(new Error('offline'));
      await renderDetail();

      expect(panel(failedPanel).getByRole('alert')).toHaveTextContent(
        LOAD_ERROR,
      );
      expect(panel(workingPanel).queryByRole('alert')).not.toBeInTheDocument();
    },
  );
});

describe('preparing a step', () => {
  const STEP_ID = PENDING.id;
  const LABEL = 'Prepare · Technical interview';

  const renderPreparing = () =>
    act(async () => {
      renderWithIntl(
        <InterviewDetail interview={INTERVIEW} preparedStepId={STEP_ID} />,
      );
    });

  it('opens a note for the step, and shows it once saved', async () => {
    const content = 'Review partitions';
    jest.mocked(addInterviewNoteAction).mockResolvedValue({
      success: true,
      note: { ...NOTE, id: 'new', stepId: STEP_ID, content },
    });
    const user = userEvent.setup();
    await renderPreparing();
    const notes = panel('Notes');
    expect(notes.getByText(LABEL)).toBeVisible();

    await user.type(notes.getByRole('textbox'), content);
    await user.click(notes.getByRole('button', { name: 'Add note' }));

    expect(addInterviewNoteAction).toHaveBeenCalledWith(INTERVIEW.id, {
      content,
      stepId: STEP_ID,
    });
    expect(await notes.findByText(content)).toBeVisible();
    expect(notes.getByText(LABEL)).toBeVisible();
    expect(notes.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('edits the note that the step already has', async () => {
    jest
      .mocked(getInterviewNotesAction)
      .mockResolvedValue([{ ...NOTE, stepId: STEP_ID }]);
    await renderPreparing();

    expect(panel('Notes').getByRole('textbox')).toHaveValue(NOTE.content);
  });
});
