import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { API_BASE_URL, type Character, type CharactersListResponse } from '../api/characters';
import { routes } from '../router/routes';

export const mockCharacters: Character[] = [
  {
    id: 1,
    name: 'Rick Sanchez',
    status: 'Alive',
    species: 'Human',
    gender: 'Male',
    origin: { name: 'Earth (C-137)' },
    location: { name: 'Citadel of Ricks' },
    image: `${API_BASE_URL}/avatar/1.jpeg`,
  },
  {
    id: 2,
    name: 'Morty Smith',
    status: 'Alive',
    species: 'Human',
    gender: 'Male',
    origin: { name: 'unknown' },
    location: { name: 'Citadel of Ricks' },
    image: `${API_BASE_URL}/avatar/2.jpeg`,
  },
];

export function createListResponse(
  results: Character[] = mockCharacters,
  pages = 3,
): CharactersListResponse {
  return {
    info: {
      count: results.length * pages,
      pages,
      next: pages > 1 ? API_BASE_URL : null,
      prev: null,
    },
    results,
  };
}

export function createJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function renderWithRouter(initialEntries: string[] = ['/']) {
  const router = createMemoryRouter(routes, { initialEntries });
  return {
    router,
    ...render(<RouterProvider router={router} />),
  };
}
