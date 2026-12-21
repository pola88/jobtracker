import { act, screen } from '@testing-library/react';

import {
  getInterviewByIdAction,
  getInterviewNotesAction,
  getInterviewStepsAction,
} from '@/actions/interviews';
import {
  type InterviewDTO,
  mapInterviewToDTO,
} from '@/lib/validators/interview';
import { mapInterviewNoteToDTO } from '@/lib/validators/interview-note';
import { useModalStore } from '@/stores/modal-store';
import { silenceConsoleError } from '@/test-utils/console';
import {
  buildInterviewNoteRecord,
  buildInterviewRecord,
} from '@/test-utils/prisma-fixtures';
import { renderWithIntl } from '@/test-utils/render';

import { SHOW_INTERVIEW_MODAL } from './modal-names';
import { ShowInterviewModal } from './show-interview-modal';

jest.mock('@/actions/interviews', () => ({
  getInterviewByIdAction: jest.fn(),
  getInterviewNotesAction: jest.fn(),
  getInterviewStepsAction: jest.fn(),
  updateInterviewStatusAction: jest.fn(),
}));
jest.mock('@/actions/interview-notes', () => ({}));
jest.mock('@/actions/interview-steps', () => ({}));

const FIRST = mapInterviewToDTO(buildInterviewRecord());
const SECOND: InterviewDTO = {
  ...FIRST,
  id: 'clint00000000000000000002',
  company: 'Globex',
};
const NOTE = mapInterviewNoteToDTO(buildInterviewNoteRecord());
const LOAD_ERROR = 'Could not load it. Please try again.';

const openInterview = (id: string) =>
  act(async () =>
    useModalStore.getState().openModal(SHOW_INTERVIEW_MODAL, { id }),
  );

const closeModal = () =>
  act(async () => useModalStore.getState().closeModal(SHOW_INTERVIEW_MODAL));

beforeEach(() => {
  useModalStore.setState({ modalStatus: {} });
  jest.mocked(getInterviewByIdAction).mockResolvedValue(FIRST);
  jest.mocked(getInterviewNotesAction).mockResolvedValue([NOTE]);
  jest.mocked(getInterviewStepsAction).mockResolvedValue([]);
});

afterEach(() => jest.restoreAllMocks());

describe('ShowInterviewModal', () => {
  it('shows the interview with its notes', async () => {
    renderWithIntl(<ShowInterviewModal />);
    await openInterview(FIRST.id);

    expect(await screen.findByText('Acme')).toBeVisible();
    expect(screen.getByText('Applied Mar 01, 2024')).toBeVisible();
    expect(await screen.findByText(NOTE.content)).toBeVisible();
  });

  it('names the close button in Spanish', async () => {
    renderWithIntl(<ShowInterviewModal />, 'es');
    await openInterview(FIRST.id);

    expect(screen.getByRole('button', { name: 'Cerrar' })).toBeVisible();
  });

  it('never shows the previous interview while the next one loads', async () => {
    renderWithIntl(<ShowInterviewModal />);
    await openInterview(FIRST.id);
    expect(await screen.findByText('Acme')).toBeVisible();
    await closeModal();

    let resolveSecond: (interview: InterviewDTO) => void = () => undefined;
    jest.mocked(getInterviewByIdAction).mockReturnValue(
      new Promise((resolve) => {
        resolveSecond = resolve;
      }),
    );
    await openInterview(SECOND.id);
    expect(screen.getByRole('dialog')).toBeVisible();
    expect(screen.queryByText('Acme')).not.toBeInTheDocument();

    await act(async () => resolveSecond(SECOND));
    expect(screen.getByText('Globex')).toBeVisible();
  });

  it('ignores a slow response of an interview that was closed', async () => {
    let resolveFirst: (interview: InterviewDTO) => void = () => undefined;
    jest.mocked(getInterviewByIdAction).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveFirst = resolve;
      }),
    );
    renderWithIntl(<ShowInterviewModal />);
    await openInterview(FIRST.id);
    await closeModal();
    jest.mocked(getInterviewByIdAction).mockResolvedValue(SECOND);
    await openInterview(SECOND.id);

    await act(async () => resolveFirst(FIRST));

    expect(screen.getByText('Globex')).toBeVisible();
    expect(screen.queryByText('Acme')).not.toBeInTheDocument();
  });

  it.each([
    [
      'the request is rejected',
      () =>
        jest
          .mocked(getInterviewByIdAction)
          .mockRejectedValue(new Error('offline')),
    ],
    [
      'the interview does not exist',
      () => jest.mocked(getInterviewByIdAction).mockResolvedValue(null),
    ],
  ])('shows an error when %s', async (_label, mockFailure) => {
    silenceConsoleError();
    mockFailure();
    renderWithIntl(<ShowInterviewModal />);
    await openInterview(FIRST.id);

    expect(await screen.findByRole('alert')).toHaveTextContent(LOAD_ERROR);
    expect(screen.queryByText('Notes')).not.toBeInTheDocument();
  });

  it.each([
    ['notes', getInterviewNotesAction, /add new step/i, /add a general note/i],
    ['steps', getInterviewStepsAction, /add a general note/i, /add new step/i],
  ])(
    'shows an error only in the %s panel when it fails to load',
    async (_label, action, workingPanel, failedPanel) => {
      silenceConsoleError();
      jest.mocked(action).mockRejectedValue(new Error('offline'));
      renderWithIntl(<ShowInterviewModal />);
      await openInterview(FIRST.id);

      expect(await screen.findByRole('alert')).toHaveTextContent(LOAD_ERROR);
      expect(screen.getByRole('button', { name: workingPanel })).toBeVisible();
      expect(
        screen.queryByRole('button', { name: failedPanel }),
      ).not.toBeInTheDocument();
    },
  );
});
