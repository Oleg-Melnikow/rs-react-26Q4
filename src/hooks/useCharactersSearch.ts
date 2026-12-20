import { useEffect, useState } from 'react';
import { fetchCharacters, type Character, type PaginationInfo } from '../api/characters';
import { useCatalogUrlParams } from './useCatalogUrlParams';

const EMPTY_PAGINATION: PaginationInfo = {
  count: 0,
  pages: 0,
  next: null,
  prev: null,
};

interface FetchState {
  settledKey: string | null;
  characters: Character[];
  pagination: PaginationInfo;
  error: string | null;
}

const INITIAL_STATE: FetchState = {
  settledKey: null,
  characters: [],
  pagination: EMPTY_PAGINATION,
  error: null,
};

function getErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'Failed to load characters';
}

export function useCharactersSearch() {
  const { validPage, currentPage, currentSearch, setPage, setSearch } = useCatalogUrlParams();
  const requestKey = validPage === null ? null : `${validPage}|${currentSearch}`;
  const [state, setState] = useState<FetchState>(INITIAL_STATE);

  useEffect(() => {
    if (validPage === null || requestKey === null) {
      return;
    }

    const controller = new AbortController();
    fetchCharacters({
      page: validPage,
      search: currentSearch,
      signal: controller.signal,
    })
      .then((data) =>
        setState({
          settledKey: requestKey,
          characters: data.results,
          pagination: data.info,
          error: null,
        }),
      )
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setState({
          ...INITIAL_STATE,
          settledKey: requestKey,
          error: getErrorMessage(err),
        });
      });

    return () => controller.abort();
  }, [validPage, currentSearch, requestKey]);

  return {
    characters: state.characters,
    currentPage,
    currentSearch,
    error: state.error,
    isLoading: requestKey === null || state.settledKey !== requestKey,
    setPage,
    setSearch,
    totalPages: state.pagination.pages,
  };
}
