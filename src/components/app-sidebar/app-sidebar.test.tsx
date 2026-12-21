import { screen, waitFor } from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { usePathname } from 'next/navigation';

import { SidebarProvider } from '@/components/ui/sidebar';
import { mockRouter } from '@/test-utils/navigation';
import { renderWithIntl } from '@/test-utils/render';

import { AppSidebar } from './app-sidebar';

jest.mock('next/navigation');

const originalFetch = global.fetch;
const originalMatchMedia = window.matchMedia;

const renderSidebar = (pathname: string, locale: 'en' | 'es' = 'es') => {
  const router = mockRouter();
  jest.mocked(usePathname).mockReturnValue(pathname);
  renderWithIntl(
    <SidebarProvider>
      <AppSidebar />
    </SidebarProvider>,
    locale,
  );
  return router;
};

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true });
  window.matchMedia = jest.fn().mockReturnValue({
    matches: false,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  });
});

afterEach(() => {
  global.fetch = originalFetch;
  window.matchMedia = originalMatchMedia;
});

describe('AppSidebar', () => {
  it.each(['/es/interviews', '/es/interviews/1'])(
    'highlights the interviews link on %s and keeps its locale',
    (pathname) => {
      renderSidebar(pathname);

      const link = screen.getByRole('link', { name: 'Entrevistas' });
      expect(link).toHaveAttribute('href', '/es/interviews');
      expect(link).toHaveAttribute('aria-current', 'page');
      expect(link).toHaveAttribute('data-active', 'true');
    },
  );

  it('does not highlight a link of another page', () => {
    renderSidebar('/en/interviews-archive', 'en');

    const link = screen.getByRole('link', { name: 'Interviews' });
    expect(link).toHaveAttribute('href', '/en/interviews');
    expect(link).not.toHaveAttribute('aria-current');
    expect(link).toHaveAttribute('data-active', 'false');
  });

  it('goes to the login page of the active locale after logging out', async () => {
    const router = renderSidebar('/es/interviews');

    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Cerrar sesión' }));

    expect(fetch).toHaveBeenCalledWith('/api/auth/logout', { method: 'POST' });
    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith('/es/login'),
    );
  });
});
