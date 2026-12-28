import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { renderWithProviders } from './test/renderWithProviders';

describe('App', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the starting heading and catalog view', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve([]),
    } as Response);

    renderWithProviders(<App />);

    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
    expect(await screen.findByText(/no products available/iu)).toBeInTheDocument();
  });
});
