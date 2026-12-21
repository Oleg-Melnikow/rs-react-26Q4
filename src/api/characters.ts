export const API_BASE_URL = 'https://rickandmortyapi.com/api/character';

export interface Character {
  id: number;
  name: string;
  status: string;
  species: string;
  gender: string;
  origin: { name: string };
  location: { name: string };
  image: string;
}

export interface PaginationInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

export interface CharactersListResponse {
  info: PaginationInfo;
  results: Character[];
}

export interface FetchCharactersParams {
  page: number;
  search?: string;
  signal?: AbortSignal;
}

const EMPTY_LIST_RESPONSE: CharactersListResponse = {
  info: { count: 0, pages: 0, next: null, prev: null },
  results: [],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCharacter(value: unknown): value is Character {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.name === 'string' &&
    typeof value.status === 'string' &&
    typeof value.species === 'string' &&
    typeof value.gender === 'string' &&
    typeof value.image === 'string' &&
    isRecord(value.origin) &&
    typeof value.origin.name === 'string' &&
    isRecord(value.location) &&
    typeof value.location.name === 'string'
  );
}

function isCharactersListResponse(value: unknown): value is CharactersListResponse {
  return (
    isRecord(value) &&
    isRecord(value.info) &&
    typeof value.info.count === 'number' &&
    typeof value.info.pages === 'number' &&
    (typeof value.info.next === 'string' || value.info.next === null) &&
    (typeof value.info.prev === 'string' || value.info.prev === null) &&
    Array.isArray(value.results) &&
    value.results.every(isCharacter)
  );
}

async function safeFetch(url: string, signal?: AbortSignal): Promise<Response> {
  try {
    return await fetch(url, { signal });
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new Error('Network error or too many requests. Please wait a moment and try again.', {
      cause: err,
    });
  }
}

function throwApiError(status: number, fallbackMessage: string): never {
  if (status === 429) {
    throw new Error('Too many requests. Please wait a moment and try again.');
  }
  throw new Error(`${fallbackMessage} (status ${status})`);
}

export async function fetchCharacters({
  page,
  search = '',
  signal,
}: FetchCharactersParams): Promise<CharactersListResponse> {
  const url = new URL(API_BASE_URL);
  url.searchParams.set('page', String(page));

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    url.searchParams.set('name', trimmedSearch);
  }

  const response = await safeFetch(url.toString(), signal);

  if (response.status === 404) {
    return EMPTY_LIST_RESPONSE;
  }

  if (!response.ok) {
    throwApiError(response.status, 'Failed to fetch characters');
  }

  const data: unknown = await response.json();
  if (!isCharactersListResponse(data)) {
    throw new Error('Invalid characters list response');
  }

  return data;
}

export async function fetchCharacterById(id: string, signal?: AbortSignal): Promise<Character> {
  const response = await safeFetch(`${API_BASE_URL}/${encodeURIComponent(id)}`, signal);

  if (response.status === 404) {
    throw new Error('Character not found');
  }

  if (!response.ok) {
    throwApiError(response.status, 'Failed to fetch character details');
  }

  const data: unknown = await response.json();
  if (!isCharacter(data)) {
    throw new Error('Invalid character details response');
  }

  return data;
}
