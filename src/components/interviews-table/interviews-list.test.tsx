import { act, screen, waitFor, within } from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { usePathname } from 'next/navigation';

import { getInterviewsAction } from '@/actions/interviews';
import {
  type InterviewListItemDTO,
  mapInterviewToDTO,
} from '@/lib/validators/interview';
import { useInterviewStore } from '@/stores/interview';
import { silenceConsoleError } from '@/test-utils/console';
import { mockRouter, mockSearchParams } from '@/test-utils/navigation';
import { buildInterviewRecord } from '@/test-utils/prisma-fixtures';
import { renderWithIntl } from '@/test-utils/render';

import { InterviewsList } from './interviews-list';

jest.mock('next/navigation');

jest.mock('@/actions/interviews', () => ({
  deleteInterviewAction: jest.fn(),
  getInterviewsAction: jest.fn(),
  updateInterviewStatusAction: jest.fn(),
}));

const INTERVIEW: InterviewListItemDTO = {
  ...mapInterviewToDTO(buildInterviewRecord()),
  nextStep: null,
  daysWithoutNews: null,
};
const COUNTS = {
  total: 14,
  active: 5,
  applied: 3,
  offer: 0,
  saved: 0,
  stand_by: 2,
  accepted: 1,
  rejected: 1,
  not_interested: 1,
  ghosted: 1,
};

const renderList = (locale?: 'en' | 'es', counts = COUNTS) =>
  renderWithIntl(<InterviewsList counts={counts} />, locale);

let router: ReturnType<typeof mockRouter>;

beforeEach(() => {
  mockSearchParams();
  router = mockRouter();
  jest.mocked(usePathname).mockReturnValue('/en/interviews');
  jest.mocked(getInterviewsAction).mockResolvedValue({
    interviews: [INTERVIEW],
    nextCursor: undefined,
    total: 1,
  });
});

afterEach(() => jest.restoreAllMocks());

describe('InterviewsList', () => {
  it('shows a status that was changed outside of the table', async () => {
    renderList();
    expect(await screen.findByText('Active')).toBeVisible();

    let resolveRefetch: () => void = () => undefined;
    jest.mocked(getInterviewsAction).mockReturnValue(
      new Promise((resolve) => {
        resolveRefetch = () =>
          resolve({
            interviews: [{ ...INTERVIEW, status: 'rejected' }],
            nextCursor: undefined,
            total: 1,
          });
      }),
    );
    await act(async () => useInterviewStore.getState().touch());
    await act(async () => resolveRefetch());

    expect(screen.getByText('Rejected')).toBeVisible();
  });

  it('shows the statuses and dates in Spanish', async () => {
    jest.mocked(getInterviewsAction).mockResolvedValue({
      interviews: [{ ...INTERVIEW, daysWithoutNews: 20 }],
      total: 1,
    });
    renderList('es');

    expect(await screen.findByText('Activa')).toBeVisible();
    expect(screen.getByText('1 mar 2024')).toBeVisible();
    expect(screen.getByText('Sin novedades hace 20 días')).toBeVisible();
  });
});

describe('opening an application', () => {
  it('links the company to its page', async () => {
    renderList('es');

    const link = await screen.findByRole('link', { name: 'Acme' });
    expect(link).toHaveAttribute('href', `/es/interviews/${INTERVIEW.id}`);
  });

  it('opens the page from anywhere in the row', async () => {
    renderList('es');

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
      total: 31,
    };
  });

const getLastQuery = () => jest.mocked(getInterviewsAction).mock.lastCall?.[0];

const nextButton = () => screen.getByRole('button', { name: 'Next page' });
const previousButton = () =>
  screen.getByRole('button', { name: 'Previous page' });

const choose = async (
  user: ReturnType<typeof userEvent.setup>,
  label: string,
  option: string,
) => {
  // jsdom doesn't implement it, and the select scrolls to its options.
  Element.prototype.scrollIntoView = jest.fn();
  screen.getByRole('combobox', { name: label }).focus();
  await user.keyboard('{Enter}');
  await user.click(screen.getByRole('option', { name: option }));
};

const openThirdPage = async () => {
  const user = userEvent.setup();
  mockPages();
  renderList();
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

    await choose(user, 'Sort', 'Company A–Z');

    expect(await screen.findByText('Page 1')).toBeVisible();
    expect(getLastQuery()).toMatchObject({
      cursor: undefined,
      sortBy: { company: 'asc' },
    });
    expect(previousButton()).toBeDisabled();
  });

  it('goes to the first page when the page size changes', async () => {
    const user = await openThirdPage();

    await choose(user, 'Rows per page', '20');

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

  it('goes back when the last row of the page is deleted', async () => {
    await openThirdPage();
    jest
      .mocked(getInterviewsAction)
      .mockImplementation(async ({ cursor }) =>
        cursor === 'cursor-2'
          ? { interviews: [], total: 20 }
          : { interviews: [{ ...INTERVIEW, company: 'Page 2' }], total: 20 },
      );

    await act(async () => useInterviewStore.getState().touch());

    expect(await screen.findByText('Page 2')).toBeVisible();
    expect(screen.getByText('Showing 11–11 of 20')).toBeVisible();
  });

  it('ignores a slow response of a page that was left', async () => {
    const user = await openThirdPage();
    let resolveFourth: () => void = () => undefined;
    jest.mocked(getInterviewsAction).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveFourth = () =>
          resolve({
            interviews: [{ ...INTERVIEW, company: 'Page 4' }],
            total: 31,
          });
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

describe('filters', () => {
  const filter = (name: RegExp) => screen.getByRole('button', { name });
  const searchBox = () =>
    screen.getByRole('searchbox', { name: 'Search company or position' });

  it('shows how many applications each filter has', async () => {
    renderList();
    await screen.findByText('Acme');

    const group = screen.getByRole('group', { name: 'Filter by status' });
    expect(
      within(group)
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual([
      'All 14',
      'Active 5',
      'Applied 3',
      'Stand by 2',
      'Saved 0',
      'Closed 4',
    ]);
    expect(filter(/^All/)).toHaveAttribute('aria-pressed', 'true');
  });

  it('filters from the first page and keeps the filter in the URL', async () => {
    const user = await openThirdPage();

    await user.click(filter(/^Closed/));

    expect(await screen.findByText('Page 1')).toBeVisible();
    expect(getLastQuery()).toMatchObject({
      group: 'closed',
      cursor: undefined,
    });
    expect(filter(/^Closed/)).toHaveAttribute('aria-pressed', 'true');
    expect(window.location.search).toBe('?status=closed');

    await user.click(filter(/^All/));
    expect(window.location.search).toBe('');
    // The third page of the first list is not remembered.
    expect(previousButton()).toBeDisabled();
  });

  it('searches once when the user stops typing', async () => {
    const user = userEvent.setup();
    renderList();
    await screen.findByText('Acme');

    await user.type(searchBox(), ' glob ');

    await waitFor(() =>
      expect(getLastQuery()).toMatchObject({ search: 'glob' }),
    );
    expect(getInterviewsAction).toHaveBeenCalledTimes(2);
    expect(window.location.search).toBe('?q=glob');
    expect(searchBox()).toHaveValue(' glob ');
  });

  it('starts with the filters of the URL and ignores unknown ones', async () => {
    mockSearchParams('?status=applied&q=acme');
    const { unmount } = renderList();
    await screen.findByText('Acme');
    expect(getLastQuery()).toMatchObject({ group: 'applied', search: 'acme' });
    expect(searchBox()).toHaveValue('acme');
    unmount();

    mockSearchParams('?status=nope');
    renderList();
    await screen.findByText('Acme');
    expect(getLastQuery()?.group).toBeUndefined();
  });

  it('empties the search when the URL is cleared from outside', async () => {
    mockSearchParams('?q=acme');
    renderList();
    await screen.findByText('Acme');

    act(() => window.history.replaceState(null, '', '/'));

    expect(searchBox()).toHaveValue('');
    await waitFor(() => expect(getLastQuery()?.search).toBeUndefined());
  });
});

describe('next step', () => {
  const showInterview = async (overrides: Partial<InterviewListItemDTO>) => {
    jest.mocked(getInterviewsAction).mockResolvedValue({
      interviews: [{ ...INTERVIEW, updatedAt: new Date(), ...overrides }],
      total: 1,
    });
    renderList();
    await screen.findByText('Acme');
  };
  const today = new Date();
  today.setHours(23, 59, 0, 0);

  it('shows the next step and when it is', async () => {
    await showInterview({
      nextStep: { title: 'Final', status: 'scheduled', scheduledAt: today },
    });
    expect(screen.getByText('Final · today 23:59')).toBeVisible();
  });

  it('shows a step without a date', async () => {
    await showInterview({
      nextStep: { title: 'Final', status: 'scheduled', scheduledAt: null },
    });
    expect(screen.getByText('Final')).toBeVisible();
  });

  it('says for how long an open application had no news', async () => {
    await showInterview({
      daysWithoutNews: 21,
    });
    expect(screen.getByText('No news for 21 days')).toBeVisible();
  });

  it('shows nothing for a closed application', async () => {
    await showInterview({
      status: 'rejected',
      nextStep: { title: 'Final', status: 'scheduled', scheduledAt: today },
    });
    expect(screen.queryByText(/Final|No news/)).not.toBeInTheDocument();
  });
});

describe('small screens', () => {
  const originalMatchMedia = window.matchMedia;
  beforeEach(() => {
    window.matchMedia = (query) => ({
      ...originalMatchMedia(query),
      matches: true,
    });
  });
  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it('shows cards that link to each application instead of a table', async () => {
    renderList('es');

    const card = await screen.findByRole('link', { name: /Acme/ });
    expect(card).toHaveAttribute('href', `/es/interviews/${INTERVIEW.id}`);
    expect(card).toHaveTextContent('Activa');
    expect(card).toHaveTextContent('Engineer · Postulado el 1 mar 2024');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});

describe('load errors', () => {
  beforeEach(() => silenceConsoleError());

  it('shows an error instead of a skeleton when the first load fails', async () => {
    jest.mocked(getInterviewsAction).mockRejectedValue(new Error('offline'));
    renderList('es');
    expect(screen.getByRole('table')).toBeVisible();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo cargar la información. Intente nuevamente.',
    );
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('keeps the rows when a refresh fails, and recovers', async () => {
    renderList();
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
    jest.mocked(getInterviewsAction).mockResolvedValue({
      interviews: [INTERVIEW],
      total: 12345,
    });
    renderList('es');

    expect(await screen.findByText('Mostrando 1–1 de 12.345')).toBeVisible();
    expect(screen.getByText('14 postulaciones · 5 activas')).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Página anterior' }),
    ).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Página siguiente' }),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Eliminar' })).toBeVisible();
  });

  it.each([
    ['nothing matches', COUNTS, /^Ninguna postulación coincide/],
    ['there are none', { ...COUNTS, total: 0 }, /^Todavía no tienes/],
  ])('explains an empty list when %s', async (_case, counts, text) => {
    jest
      .mocked(getInterviewsAction)
      .mockResolvedValue({ interviews: [], total: 0 });
    renderList('es', counts);

    expect(await screen.findByText(text)).toBeVisible();
  });
});
