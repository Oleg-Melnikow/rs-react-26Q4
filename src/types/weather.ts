export type Units = 'metric' | 'imperial';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface WeatherInfo {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: WeatherInfo;
  status: Status;
  error?: string;
}

export interface SearchedWeather {
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather: WeatherInfo;
}

export interface GeocodingLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
}

export interface GeocodingResponse {
  results?: GeocodingLocation[];
}

export interface OpenMeteoCurrentWeather {
  time: string;
  interval: number;
  temperature_2m: number;
  weather_code: number;
}

export interface ForecastResponse {
  latitude: number;
  longitude: number;
  current?: OpenMeteoCurrentWeather;
}
