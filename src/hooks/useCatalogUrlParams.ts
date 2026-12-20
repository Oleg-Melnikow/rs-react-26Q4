import { useEffect } from 'react';
import { useSearchParams } from 'react-router';

function parsePageParam(rawPage: string | null): number | null {
  if (!rawPage || !/^\d+$/u.test(rawPage)) {
    return null;
  }
  const page = Number(rawPage);
  return Number.isSafeInteger(page) && page >= 1 ? page : null;
}

export function useCatalogUrlParams() {
  const [searchParams, setSearchParams] = useSearchParams();
  const validPage = parsePageParam(searchParams.get('page'));
  const currentSearch = searchParams.get('search') ?? '';

  useEffect(() => {
    if (validPage === null) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('page', '1');
      setSearchParams(nextParams, { replace: true });
    }
  }, [validPage, searchParams, setSearchParams]);

  const setSearch = (rawQuery: string) => {
    const nextParams = new URLSearchParams();
    nextParams.set('page', '1');
    const trimmed = rawQuery.trim();
    if (trimmed) {
      nextParams.set('search', trimmed);
    }
    setSearchParams(nextParams);
  };

  const setPage = (nextPage: number) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', String(nextPage));
    setSearchParams(nextParams);
  };

  return {
    validPage,
    currentPage: validPage ?? 1,
    currentSearch,
    setPage,
    setSearch,
  };
}
