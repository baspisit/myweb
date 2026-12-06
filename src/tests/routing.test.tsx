import { Suspense } from 'react';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary, RouteErrorBoundary } from '@/app/ErrorBoundary';
import { LocaleProvider } from '@/app/providers/LocaleProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { appRoutes } from '@/app/router';
import { ROUTES, routes } from '@/app/routes';

function renderAtRoute(initialEntry: string) {
  const memoryRouter = createMemoryRouter(appRoutes, {
    initialEntries: [initialEntry],
  });

  return render(
    <ThemeProvider>
      <LocaleProvider>
        <ErrorBoundary>
          <Suspense fallback={<div>Loading…</div>}>
            <RouterProvider router={memoryRouter} />
          </Suspense>
        </ErrorBoundary>
      </LocaleProvider>
    </ThemeProvider>,
  );
}

describe('routes & routing', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
  });

  it('defines all top-level pages via ROUTES and routes', () => {
    expect(Object.keys(routes)).toHaveLength(11);
    expect(ROUTES).toBe(routes);
    expect(routes.labPcs).toBe('/lab-pcs');
  });

  it('renders NotFoundPage for unknown routes', async () => {
    renderAtRoute('/this-route-does-not-exist');
    expect(await screen.findByText(/page not found/i)).toBeInTheDocument();
  });

  it('renders ErrorBoundary fallback UI when a child throws', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    function BrokenComponent(): null {
      throw new Error('Boom during render');
    }

    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /something went wrong/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /reload page/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /return home/i })).toHaveAttribute('href', ROUTES.home);

    consoleSpy.mockRestore();
  });

  it('renders RouteErrorBoundary when a route loader or element throws', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    function RouteCrash(): null {
      throw new Error('Route failure');
    }

    const memoryRouter = createMemoryRouter(
      [
        {
          path: ROUTES.home,
          errorElement: <RouteErrorBoundary />,
          element: <RouteCrash />,
        },
      ],
      { initialEntries: [ROUTES.home] },
    );

    render(<RouterProvider router={memoryRouter} />);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Route failure')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /reload page/i })).toBeInTheDocument();

    consoleSpy.mockRestore();
  });
});
