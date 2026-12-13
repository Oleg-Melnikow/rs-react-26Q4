import { useEffect, useState } from 'react';
import { searchCityWeather } from '../api/weatherApi';
import type { SearchedWeather, Status, Units } from '../types/weather';

interface SearchRequest {
  city: string;
  units: Units;
  requestId: number;
}

interface SearchState {
  status: Status;
  data: SearchedWeather | null;
  error: string | null;
}

export function useWeatherSearch() {
  const [searchRequest, setSearchRequest] = useState<SearchRequest | null>(null);
  const [searchState, setSearchState] = useState<SearchState>({
    status: 'idle',
    data: null,
    error: null,
  });

  useEffect(() => {
    if (!searchRequest) {
      return;
    }

    const controller = new AbortController();

    const loadWeather = async () => {
      try {
        const result = await searchCityWeather(
          searchRequest.city,
          searchRequest.units,
          controller.signal,
        );
        setSearchState({ status: 'success', data: result, error: null });
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const message = err instanceof Error ? err.message : 'Failed to fetch weather';
        setSearchState({ status: 'error', data: null, error: message });
      }
    };

    void loadWeather();

    return () => {
      controller.abort();
    };
  }, [searchRequest]);

  const search = (city: string, units: Units) => {
    setSearchRequest({ city, units, requestId: Date.now() });
    setSearchState((prev) => ({ ...prev, status: 'loading', error: null }));
  };

  return { searchState, search } as const;
}
