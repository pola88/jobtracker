import { screen, waitFor } from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { usePathname } from 'next/navigation';
import { toast } from 'sonner';

import { SidebarProvider } from '@/components/ui/sidebar';
import { mockRouter } from '@/test-utils/navigation';
import { renderWithIntl } from '@/test-utils/render';

import { AppSidebar } from './app-sidebar';
import { MobileNav } from './mobile-nav';

jest.mock('next/navigation');
jest.mock('sonner', () => ({ toast: { error: jest.fn() } }));

const originalFetch = global.fetch;

const renderSidebar = (pathname: string, locale: 'en' | 'es' = 'es') => {
  const router = mockRouter();
  jest.mocked(usePathname).mockReturnValue(pathname);
  renderWithIntl(
    <SidebarProvider>
      <AppSidebar userName='ana@example.com' applicationCount={38} />
      <MobileNav />
    </SidebarProvider>,
    locale,
  );
  return router;
};

const clickLogout = () =>
  userEvent
    .setup()
    .click(screen.getByRole('button', { name: 'Cerrar sesión' }));

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true });
});

afterEach(() => {
  jest.restoreAllMocks();
  global.fetch = originalFetch;
});

// jsdom doesn't apply CSS, so both the sidebar and the mobile bar are rendered.
const NAVIGATIONS = [
  ['sidebar', 0],
  ['mobile bar', 1],
] as const;

describe.each(NAVIGATIONS)('%s', (_name, index) => {
  it.each(['/es/interviews', '/es/interviews/1'])(
    'highlights the applications link on %s and keeps its locale',
    (pathname) => {
      renderSidebar(pathname);

      const link = screen.getAllByRole('link', { name: 'Postulaciones' })[
        index
      ];
      expect(link).toHaveAttribute('href', '/es/interviews');
      expect(link).toHaveAttribute('aria-current', 'page');
    },
  );

  it('does not highlight a link of another page', () => {
    renderSidebar('/en/interviews-archive', 'en');

    const link = screen.getAllByRole('link', { name: 'Applications' })[index];
    expect(link).toHaveAttribute('href', '/en/interviews');
    expect(link).not.toHaveAttribute('aria-current');
  });
});

describe('logging out', () => {
  it('goes to the login page of the active locale after logging out', async () => {
    const router = renderSidebar('/es/interviews');

    await clickLogout();

    expect(fetch).toHaveBeenCalledWith('/api/auth/logout', { method: 'POST' });
    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith('/es/login'),
    );
  });

  it.each([
    ['the request fails', () => Promise.reject(new Error('offline'))],
    ['the server answers with an error', async () => ({ ok: false })],
  ])('stays on the page and shows an error when %s', async (_case, respond) => {
    jest.spyOn(console, 'error').mockImplementation();
    jest.mocked(fetch).mockImplementation(respond as unknown as typeof fetch);
    const router = renderSidebar('/es/interviews');

    await clickLogout();

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'No se pudo cerrar la sesión. Intente nuevamente.',
        expect.anything(),
      ),
    );
    expect(router.replace).not.toHaveBeenCalled();
  });
});

it('shows whose session is open and how many applications it has', () => {
  renderSidebar('/es/interviews');

  expect(screen.getByText('ana@example.com')).toBeInTheDocument();
  expect(screen.getByText('38')).toBeInTheDocument();
});
