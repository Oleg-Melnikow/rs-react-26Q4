import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createJsonResponse,
  createListResponse,
  mockCharacters,
  renderWithRouter,
} from '../test/testUtils';

describe('CharacterDetails in Outlet', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('opens character details, preserves query params, and closes back to list', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/character/1')) {
        return Promise.resolve(createJsonResponse(mockCharacters[0]));
      }
      return Promise.resolve(createJsonResponse(createListResponse()));
    });

    const { router } = renderWithRouter(['/characters?page=2&search=Rick']);

    await user.click(await screen.findByRole('link', { name: /rick sanchez/iu }));

    expect(router.state.location.pathname).toBe('/characters/1');
    expect(router.state.location.search).toBe('?page=2&search=Rick');
    expect(await screen.findByText('Citadel of Ricks')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /close/iu }));

    expect(router.state.location.pathname).toBe('/characters');
    expect(router.state.location.search).toBe('?page=2&search=Rick');
  });

  it('renders error message inside detail panel when character ID is not found', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/character/9999')) {
        return Promise.resolve(createJsonResponse({ error: 'Character not found' }, 404));
      }
      return Promise.resolve(createJsonResponse(createListResponse()));
    });

    renderWithRouter(['/characters/9999?page=1']);

    expect(await screen.findByRole('alert')).toHaveTextContent(/character not found/iu);
    expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
  });
});
