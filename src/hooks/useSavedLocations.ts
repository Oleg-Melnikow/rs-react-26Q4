import { useCallback, useMemo } from 'react';
import {
  savedLocationsReducer,
  type SavedLocationsAction,
} from '../reducers/savedLocationsReducer';
import type { SavedLocation, Status, WeatherInfo } from '../types/weather';
import { useLocalStorage } from './useLocalStorage';

const STORAGE_KEY = 'weather-dashboard-saved-locations';

function isValidStatus(value: unknown): value is Status {
  return value === 'idle' || value === 'loading' || value === 'success' || value === 'error';
}

function isValidWeatherInfo(value: unknown): value is WeatherInfo {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.tempC === 'number' &&
    typeof candidate.code === 'number' &&
    typeof candidate.fetchedAt === 'number'
  );
}

function isSavedLocation(value: unknown): value is SavedLocation {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.latitude === 'number' &&
    typeof candidate.longitude === 'number' &&
    (candidate.units === 'metric' || candidate.units === 'imperial') &&
    isValidStatus(candidate.status) &&
    (candidate.weather === undefined || isValidWeatherInfo(candidate.weather)) &&
    (candidate.error === undefined || typeof candidate.error === 'string')
  );
}

function isSavedLocationsArray(value: unknown): value is SavedLocation[] {
  return Array.isArray(value) && value.every((item) => isSavedLocation(item));
}

function normalizeLocations(items: SavedLocation[]): SavedLocation[] {
  return items.map((item) =>
    item.status === 'loading' ? { ...item, status: item.weather ? 'success' : 'idle' } : item,
  );
}

function createLocationActions(dispatch: (action: SavedLocationsAction) => void) {
  return {
    addLocation: (location: SavedLocation) => dispatch({ type: 'ADD_LOCATION', payload: location }),
    removeLocation: (id: string) => dispatch({ type: 'REMOVE_LOCATION', payload: { id } }),
    startRefetch: (id: string) => dispatch({ type: 'REFETCH_START', payload: { id } }),
    completeRefetch: (id: string, weather: WeatherInfo) =>
      dispatch({ type: 'REFETCH_SUCCESS', payload: { id, weather } }),
    failRefetch: (id: string, error: string) =>
      dispatch({ type: 'REFETCH_ERROR', payload: { id, error } }),
  };
}

export function useSavedLocations() {
  const [rawLocations, setLocations, storageError] = useLocalStorage<SavedLocation[]>(
    STORAGE_KEY,
    [],
    isSavedLocationsArray,
  );

  const dispatch = useCallback(
    (action: SavedLocationsAction) => {
      setLocations((prev) => savedLocationsReducer(prev, action));
    },
    [setLocations],
  );

  const actions = useMemo(() => createLocationActions(dispatch), [dispatch]);

  return {
    locations: normalizeLocations(rawLocations),
    storageError,
    ...actions,
  } as const;
}
