import type {
  ForecastResponse,
  GeocodingLocation,
  GeocodingResponse,
  OpenMeteoCurrentWeather,
  SearchedWeather,
  Units,
  WeatherInfo,
} from '../types/weather';

const GEOCODING_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_API_URL = 'https://api.open-meteo.com/v1/forecast';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isGeocodingLocation(value: unknown): value is GeocodingLocation {
  if (!isRecord(value)) {
    return false;
  }

  const { id, name, latitude, longitude, country, admin1 } = value;

  return (
    typeof id === 'number' &&
    typeof name === 'string' &&
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    (country === undefined || typeof country === 'string') &&
    (admin1 === undefined || typeof admin1 === 'string')
  );
}

function isGeocodingResponse(value: unknown): value is GeocodingResponse {
  if (!isRecord(value)) {
    return false;
  }

  const { results } = value;

  if (results === undefined) {
    return true;
  }

  return Array.isArray(results) && results.every((item) => isGeocodingLocation(item));
}

function isOpenMeteoCurrentWeather(value: unknown): value is OpenMeteoCurrentWeather {
  if (!isRecord(value)) {
    return false;
  }

  const { time, interval, temperature_2m, weather_code } = value;

  return (
    typeof time === 'string' &&
    typeof interval === 'number' &&
    typeof temperature_2m === 'number' &&
    typeof weather_code === 'number'
  );
}

function isForecastResponse(value: unknown): value is ForecastResponse {
  if (!isRecord(value)) {
    return false;
  }

  const { latitude, longitude, current } = value;

  return (
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    (current === undefined || isOpenMeteoCurrentWeather(current))
  );
}

export async function geocodeCity(city: string, signal?: AbortSignal): Promise<GeocodingLocation> {
  const params = new URLSearchParams({
    name: city,
    count: '1',
    language: 'en',
    format: 'json',
  });

  const response = await fetch(`${GEOCODING_API_URL}?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error('Failed to fetch city coordinates');
  }

  const data: unknown = await response.json();

  if (!isGeocodingResponse(data)) {
    throw new Error('Invalid geocoding response format');
  }

  if (!data.results || data.results.length === 0) {
    throw new Error(`City "${city}" not found`);
  }

  return data.results[0];
}

export async function fetchCurrentWeather(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<WeatherInfo> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: 'celsius',
  });

  const response = await fetch(`${FORECAST_API_URL}?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error('Failed to fetch weather data');
  }

  const data: unknown = await response.json();

  if (!isForecastResponse(data)) {
    throw new Error('Invalid weather response format');
  }

  if (!data.current) {
    throw new Error('Current weather data is unavailable');
  }

  return {
    tempC: data.current.temperature_2m,
    code: data.current.weather_code,
    fetchedAt: Date.now(),
  };
}

export async function searchCityWeather(
  city: string,
  units: Units,
  signal?: AbortSignal,
): Promise<SearchedWeather> {
  const trimmedCity = city.trim();

  if (!trimmedCity) {
    throw new Error('Please enter a city name');
  }

  const location = await geocodeCity(trimmedCity, signal);
  const weather = await fetchCurrentWeather(location.latitude, location.longitude, signal);

  const displayName = location.country ? `${location.name}, ${location.country}` : location.name;

  return {
    name: displayName,
    latitude: location.latitude,
    longitude: location.longitude,
    units,
    weather,
  };
}
