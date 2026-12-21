import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { RouteErrorFallback } from './components/RouteErrorFallback';
import { createJsonResponse, createListResponse, renderWithRouter } from './test/testUtils';

function BrokenComponent(): never {
  throw new Error('Unexpected render crash');
}

describe('Application routing', () => {
  beforeEach(() => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(createJsonResponse(createListResponse()));
  });

  afterEach(() => vi.restoreAllMocks());

  it('renders App root and redirects from "/" to "/characters?page=1"', async () => {
    render(<App />);

    expect(await screen.findByRole('heading', { name: /character catalog/iu })).toBeInTheDocument();
  });

  it('navigates to About page and highlights active NavLink', async () => {
    const user = userEvent.setup();
    renderWithRouter(['/characters?page=1']);

    const aboutLink = await screen.findByRole('link', { name: /about/iu });
    await user.click(aboutLink);

    expect(screen.getByRole('heading', { name: /about/iu })).toBeInTheDocument();
    expect(aboutLink).toHaveAttribute('aria-current', 'page');
  });

  it('renders 404 NotFoundPage on unknown route and navigates back', async () => {
    const user = userEvent.setup();
    const { router } = renderWithRouter(['/non-existent-route']);

    expect(screen.getByRole('heading', { name: /page not found/iu })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /back to catalog/iu }));
    expect(router.state.location.pathname).toBe('/characters');
  });

  it('renders RouteErrorFallback when a route throws an error', () => {
    const errorRouter = createMemoryRouter([
      {
        path: '/',
        element: <BrokenComponent />,
        errorElement: <RouteErrorFallback />,
      },
    ]);

    render(<RouterProvider router={errorRouter} />);

    expect(screen.getByRole('alert')).toHaveTextContent(/unexpected render crash/iu);
  });
});
