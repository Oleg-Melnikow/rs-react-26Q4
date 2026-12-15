import { describe, expect, it } from 'vitest';
import type { SavedLocation, WeatherInfo } from '../types/weather';
import { savedLocationsReducer, type SavedLocationsAction } from './savedLocationsReducer';

const sampleWeather: WeatherInfo = {
  tempC: 20,
  code: 0,
  fetchedAt: 1_700_000_000_000,
};

const sampleLocation: SavedLocation = {
  id: 'loc-1',
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.56,
  units: 'metric',
  weather: sampleWeather,
  status: 'success',
};

describe('savedLocationsReducer: add and remove', () => {
  it('adds a new location when list is empty', () => {
    const nextState = savedLocationsReducer([], {
      type: 'ADD_LOCATION',
      payload: sampleLocation,
    });

    expect(nextState).toEqual([sampleLocation]);
  });

  it('ignores duplicate location with same id or same name and units', () => {
    const initialState = [sampleLocation];
    const bySameId = savedLocationsReducer(initialState, {
      type: 'ADD_LOCATION',
      payload: { ...sampleLocation, name: 'Other City' },
    });
    const bySameNameAndUnits = savedLocationsReducer(initialState, {
      type: 'ADD_LOCATION',
      payload: { ...sampleLocation, id: 'loc-2' },
    });

    expect(bySameId).toBe(initialState);
    expect(bySameNameAndUnits).toBe(initialState);
  });

  it('removes location by id', () => {
    const nextState = savedLocationsReducer([sampleLocation], {
      type: 'REMOVE_LOCATION',
      payload: { id: 'loc-1' },
    });

    expect(nextState).toEqual([]);
  });
});

describe('savedLocationsReducer: refetch lifecycle', () => {
  it('handles REFETCH_START, REFETCH_ERROR and REFETCH_SUCCESS', () => {
    const loadingState = savedLocationsReducer([sampleLocation], {
      type: 'REFETCH_START',
      payload: { id: 'loc-1' },
    });
    expect(loadingState[0]?.status).toBe('loading');

    const errorState = savedLocationsReducer(loadingState, {
      type: 'REFETCH_ERROR',
      payload: { id: 'loc-1', error: 'Network error' },
    });
    expect(errorState[0]?.status).toBe('error');
    expect(errorState[0]?.error).toBe('Network error');
    expect(errorState[0]?.weather).toEqual(sampleWeather);

    const updatedWeather: WeatherInfo = {
      tempC: 25,
      code: 1,
      fetchedAt: 1_700_000_050_000,
    };
    const successState = savedLocationsReducer(errorState, {
      type: 'REFETCH_SUCCESS',
      payload: { id: 'loc-1', weather: updatedWeather },
    });
    expect(successState[0]?.status).toBe('success');
    expect(successState[0]?.weather).toEqual(updatedWeather);
    expect(successState[0]?.error).toBeUndefined();
  });
});

describe('savedLocationsReducer: no-op cases', () => {
  it('returns same state reference for unknown id or unknown action', () => {
    const initialState = [sampleLocation];
    const unchangedById = savedLocationsReducer(initialState, {
      type: 'REFETCH_START',
      payload: { id: 'missing-id' },
    });
    const unknownAction = {
      type: 'UNKNOWN_ACTION',
    } as unknown as SavedLocationsAction;
    const unchangedByAction = savedLocationsReducer(initialState, unknownAction);

    expect(unchangedById).toBe(initialState);
    expect(unchangedByAction).toBe(initialState);
  });
});
