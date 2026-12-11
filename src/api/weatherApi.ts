import type { GeocodingLocation, GeocodingResponse } from '../types/weather';

const GEOCODING_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';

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

  return Array.isArray(results) && results.every(isGeocodingLocation);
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
