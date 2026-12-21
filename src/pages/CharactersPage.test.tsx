import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createJsonResponse,
  createListResponse,
  mockCharacters,
  renderWithRouter,
} from '../test/testUtils';

function mockCharactersApi() {
  vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    const url = typeof input === 'string' ? input : input.toString();
    if (url.includes('name=Unknown')) {
      return Promise.resolve(createJsonResponse({ error: 'There is nothing here' }, 404));
    }
    return Promise.resolve(createJsonResponse(createListResponse(mockCharacters, 3)));
  });
}

describe('CharactersPage', () => {
  afterEach(() => vi.restoreAllMocks());

  it('normalizes invalid page param and paginates', async () => {
    const user = userEvent.setup();
    mockCharactersApi();
    const { router } = renderWithRouter(['/characters?page=invalid']);

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?page=1');

    await user.click(screen.getByRole('button', { name: /next/iu }));
    expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?page=2');

    await user.click(screen.getByRole('button', { name: /previous/iu }));
    expect(await screen.findByText('Page 1 of 3')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?page=1');
  });

  it('searches characters, resets page to 1, and handles empty results', async () => {
    const user = userEvent.setup();
    mockCharactersApi();
    const { router } = renderWithRouter(['/characters?page=2']);

    await screen.findByText('Rick Sanchez');
    await user.type(screen.getByLabelText(/search characters/iu), 'Unknown');
    await user.click(screen.getByRole('button', { name: /^search$/iu }));

    expect(await screen.findByText(/no characters found/iu)).toBeInTheDocument();
    expect(router.state.location.search).toBe('?page=1&search=Unknown');

    await user.click(screen.getByRole('button', { name: /clear/iu }));
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?page=1');
  });

  it('displays error message when API fails with 429', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createJsonResponse({ error: 'Too many requests' }, 429),
    );
    renderWithRouter(['/characters?page=1']);

    expect(await screen.findByRole('alert')).toHaveTextContent(/too many requests/iu);
  });
});
