import type { SavedLocation, WeatherInfo } from '../types/weather';

export type SavedLocationsAction =
  | { type: 'ADD_LOCATION'; payload: SavedLocation }
  | { type: 'REMOVE_LOCATION'; payload: { id: string } }
  | { type: 'REFETCH_START'; payload: { id: string } }
  | { type: 'REFETCH_SUCCESS'; payload: { id: string; weather: WeatherInfo } }
  | { type: 'REFETCH_ERROR'; payload: { id: string; error: string } };

function updateLocationById(
  state: SavedLocation[],
  id: string,
  patch: Partial<SavedLocation>,
): SavedLocation[] {
  if (!state.some((item) => item.id === id)) {
    return state;
  }

  return state.map((item) => (item.id === id ? { ...item, ...patch } : item));
}

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'ADD_LOCATION': {
      const exists = state.some(
        (item) =>
          item.id === action.payload.id ||
          (item.name === action.payload.name && item.units === action.payload.units),
      );
      return exists ? state : [...state, action.payload];
    }

    case 'REMOVE_LOCATION':
      return state.filter((item) => item.id !== action.payload.id);

    case 'REFETCH_START':
      return updateLocationById(state, action.payload.id, {
        status: 'loading',
        error: undefined,
      });

    case 'REFETCH_SUCCESS':
      return updateLocationById(state, action.payload.id, {
        status: 'success',
        weather: action.payload.weather,
        error: undefined,
      });

    case 'REFETCH_ERROR':
      return updateLocationById(state, action.payload.id, {
        status: 'error',
        error: action.payload.error,
      });

    default: {
      const exhaustiveCheck: never = action;
      void exhaustiveCheck;
      return state;
    }
  }
}
