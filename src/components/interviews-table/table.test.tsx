import { act, screen } from '@testing-library/react';

import {
  countInterviewAction,
  getInterviewsAction,
} from '@/actions/interviews';
import { mapInterviewToDTO } from '@/lib/validators/interview';
import { useInterviewStore } from '@/stores/interview';
import { buildInterviewRecord } from '@/test-utils/prisma-fixtures';
import { renderWithIntl } from '@/test-utils/render';

import { InterviewsTable } from './table';

jest.mock('@/actions/interviews', () => ({
  countInterviewAction: jest.fn(),
  deleteInterviewAction: jest.fn(),
  getInterviewsAction: jest.fn(),
  updateInterviewStatusAction: jest.fn(),
}));

const INTERVIEW = mapInterviewToDTO(buildInterviewRecord());

beforeEach(() => {
  jest.mocked(countInterviewAction).mockResolvedValue(1);
  jest.mocked(getInterviewsAction).mockResolvedValue({
    interviews: [INTERVIEW],
    nextCursor: undefined,
  });
});

describe('InterviewsTable', () => {
  it('shows a status that was changed outside of the table', async () => {
    renderWithIntl(<InterviewsTable />);
    expect(await screen.findByText('Active')).toBeVisible();

    let resolveRefetch: () => void = () => undefined;
    jest.mocked(getInterviewsAction).mockReturnValue(
      new Promise((resolve) => {
        resolveRefetch = () =>
          resolve({
            interviews: [{ ...INTERVIEW, status: 'rejected' }],
            nextCursor: undefined,
          });
      }),
    );
    await act(async () => useInterviewStore.getState().touch());
    await act(async () => resolveRefetch());

    expect(screen.getByText('Rejected')).toBeVisible();
  });

  it('shows the statuses and dates in Spanish', async () => {
    renderWithIntl(<InterviewsTable />, 'es');

    expect(await screen.findByText('Activa')).toBeVisible();
    expect(screen.getByText('2024 mar 01')).toBeVisible();
    expect(screen.getByText(/^hace /)).toBeVisible();
  });
});
