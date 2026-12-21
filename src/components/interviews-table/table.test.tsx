import { act, screen, waitFor } from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { usePathname } from 'next/navigation';

import {
  countInterviewAction,
  getInterviewsAction,
} from '@/actions/interviews';
import { mapInterviewToDTO } from '@/lib/validators/interview';
import { useInterviewStore } from '@/stores/interview';
import { silenceConsoleError } from '@/test-utils/console';
import { mockRouter } from '@/test-utils/navigation';
import { buildInterviewRecord } from '@/test-utils/prisma-fixtures';
import { renderWithIntl } from '@/test-utils/render';

import { InterviewsTable } from './table';

jest.mock('next/navigation');

jest.mock('@/actions/interviews', () => ({
  countInterviewAction: jest.fn(),
  deleteInterviewAction: jest.fn(),
  getInterviewsAction: jest.fn(),
  updateInterviewStatusAction: jest.fn(),
}));

const INTERVIEW = mapInterviewToDTO(buildInterviewRecord());

let router: ReturnType<typeof mockRouter>;

beforeEach(() => {
  router = mockRouter();
  jest.mocked(usePathname).mockReturnValue('/en/interviews');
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

describe('opening an application', () => {
  it('links the company to its page', async () => {
    renderWithIntl(<InterviewsTable />, 'es');

    const link = await screen.findByRole('link', { name: 'Acme' });
    expect(link).toHaveAttribute('href', `/es/interviews/${INTERVIEW.id}`);
  });

  it('opens the page from anywhere in the row', async () => {
    renderWithIntl(<InterviewsTable />, 'es');

    await userEvent.setup().click(await screen.findByText('Engineer'));

    expect(router.push).toHaveBeenCalledWith(`/es/interviews/${INTERVIEW.id}`);
  });
});

const PAGE_CURSORS = ['cursor-1', 'cursor-2', 'cursor-3'];

/** Serves four pages. The company of each one is "Page 1", "Page 2"... */
const mockPages = () =>
  jest.mocked(getInterviewsAction).mockImplementation(async ({ cursor }) => {
    const pageIndex = cursor ? PAGE_CURSORS.indexOf(cursor) + 1 : 0;
    return {
      interviews: [{ ...INTERVIEW, company: `Page ${pageIndex + 1}` }],
      nextCursor: PAGE_CURSORS[pageIndex],
    };
  });

const getLastQuery = () => jest.mocked(getInterviewsAction).mock.lastCall?.[0];

const nextButton = () => screen.getByRole('button', { name: 'Next page' });
const previousButton = () =>
  screen.getByRole('button', { name: 'Previous page' });

const openThirdPage = async () => {
  const user = userEvent.setup();
  mockPages();
  renderWithIntl(<InterviewsTable />);
  await screen.findByText('Page 1');
  await user.click(nextButton());
  await screen.findByText('Page 2');
  await user.click(nextButton());
  await screen.findByText('Page 3');
  return user;
};

describe('pagination', () => {
  it('goes back through every visited page', async () => {
    const user = await openThirdPage();

    await user.click(previousButton());
    expect(await screen.findByText('Page 2')).toBeVisible();
    await user.click(previousButton());
    expect(await screen.findByText('Page 1')).toBeVisible();

    expect(previousButton()).toBeDisabled();
    await user.click(nextButton());
    expect(await screen.findByText('Page 2')).toBeVisible();
  });

  it('disables the next page on the last one', async () => {
    const user = await openThirdPage();

    await user.click(nextButton());

    expect(await screen.findByText('Page 4')).toBeVisible();
    expect(nextButton()).toBeDisabled();
  });

  it('goes to the first page when the order changes', async () => {
    const user = await openThirdPage();

    await user.click(screen.getByRole('button', { name: 'Company' }));

    expect(await screen.findByText('Page 1')).toBeVisible();
    expect(getLastQuery()).toEqual({
      cursor: undefined,
      pageSize: 10,
      sortBy: { company: 'asc' },
    });
    expect(previousButton()).toBeDisabled();
  });

  it('goes to the first page when the page size changes', async () => {
    const user = await openThirdPage();

    // jsdom doesn't implement it, and the select scrolls to its options.
    Element.prototype.scrollIntoView = jest.fn();
    screen.getByRole('combobox').focus();
    await user.keyboard('{Enter}');
    await user.click(screen.getByRole('option', { name: '20' }));

    expect(await screen.findByText('Page 1')).toBeVisible();
    expect(getLastQuery()).toMatchObject({ cursor: undefined, pageSize: 20 });
    expect(previousButton()).toBeDisabled();
  });

  it('keeps the page and the rows while an interview is refreshed', async () => {
    await openThirdPage();
    jest.mocked(getInterviewsAction).mockReturnValue(new Promise(() => {}));

    await act(async () => useInterviewStore.getState().touch());

    expect(getLastQuery()).toMatchObject({ cursor: 'cursor-2' });
    expect(screen.getByText('Page 3')).toBeVisible();
  });

  it('cannot skip a page while the next one loads', async () => {
    const user = await openThirdPage();
    jest.mocked(getInterviewsAction).mockReturnValue(new Promise(() => {}));

    await user.click(nextButton());

    expect(screen.getByText('Page 3')).toBeVisible();
    expect(nextButton()).toBeDisabled();
    expect(previousButton()).toBeEnabled();
  });

  it('ignores a slow response of a page that was left', async () => {
    const user = await openThirdPage();
    let resolveFourth: () => void = () => undefined;
    jest.mocked(getInterviewsAction).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveFourth = () =>
          resolve({ interviews: [{ ...INTERVIEW, company: 'Page 4' }] });
      }),
    );

    await user.click(nextButton());
    await user.click(previousButton());
    await user.click(previousButton());
    expect(await screen.findByText('Page 2')).toBeVisible();
    await act(async () => resolveFourth());

    expect(screen.getByText('Page 2')).toBeVisible();
    expect(screen.queryByText('Page 4')).not.toBeInTheDocument();
  });
});

describe('load errors', () => {
  beforeEach(() => silenceConsoleError());
  afterEach(() => jest.restoreAllMocks());

  it('shows an error instead of a skeleton when the first load fails', async () => {
    jest.mocked(getInterviewsAction).mockRejectedValue(new Error('offline'));
    renderWithIntl(<InterviewsTable />, 'es');
    expect(screen.getByRole('table')).toBeVisible();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo cargar la información. Intente nuevamente.',
    );
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('keeps the rows when a refresh fails, and recovers', async () => {
    renderWithIntl(<InterviewsTable />);
    expect(await screen.findByText('Acme')).toBeVisible();

    jest
      .mocked(getInterviewsAction)
      .mockRejectedValueOnce(new Error('offline'));
    await act(async () => useInterviewStore.setState({ updatedAt: 1 }));
    expect(screen.getByRole('alert')).toBeVisible();
    expect(screen.getByText('Acme')).toBeVisible();

    await act(async () => useInterviewStore.setState({ updatedAt: 2 }));
    await waitFor(() =>
      expect(screen.queryByRole('alert')).not.toBeInTheDocument(),
    );
  });
});

describe('texts in Spanish', () => {
  it('translates the controls around the rows', async () => {
    jest.mocked(countInterviewAction).mockResolvedValue(12345);
    renderWithIntl(<InterviewsTable />, 'es');

    expect(
      await screen.findByText('Mostrando 1 de 12.345 filas'),
    ).toBeVisible();
    expect(screen.getByText('Mostrar')).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Página anterior' }),
    ).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Página siguiente' }),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Eliminar' })).toBeVisible();
  });

  it('says that there are no results', async () => {
    jest.mocked(getInterviewsAction).mockResolvedValue({ interviews: [] });
    renderWithIntl(<InterviewsTable />, 'es');

    expect(await screen.findByText('Sin resultados.')).toBeVisible();
  });
});
