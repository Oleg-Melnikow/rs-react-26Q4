import { useEffect, useState } from 'react';
import { fetchCurrentWeather } from '../api/weatherApi';
import type { SavedLocation, WeatherInfo } from '../types/weather';

interface UseLocationRefetchParams {
  location: SavedLocation;
  onRefetchStart: (id: string) => void;
  onRefetchSuccess: (id: string, weather: WeatherInfo) => void;
  onRefetchError: (id: string, error: string) => void;
}

export function useLocationRefetch({
  location,
  onRefetchStart,
  onRefetchSuccess,
  onRefetchError,
}: UseLocationRefetchParams) {
  const [refetchCount, setRefetchCount] = useState(0);
  const { id, latitude, longitude } = location;

  useEffect(() => {
    if (refetchCount === 0) return;
    const controller = new AbortController();

    const refreshWeather = async () => {
      try {
        const freshWeather = await fetchCurrentWeather(latitude, longitude, controller.signal);
        onRefetchSuccess(id, freshWeather);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Failed to refresh weather';
        onRefetchError(id, message);
      }
    };

    void refreshWeather();
    return () => controller.abort();
  }, [refetchCount, id, latitude, longitude, onRefetchSuccess, onRefetchError]);

  return () => {
    onRefetchStart(id);
    setRefetchCount((count) => count + 1);
  };
}
