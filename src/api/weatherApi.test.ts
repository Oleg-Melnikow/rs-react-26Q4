import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchCurrentWeather, geocodeCity, searchCityWeather } from './weatherApi';

function mockJsonResponse(data: unknown, ok = true, status = 200) {
  return Promise.resolve({
    ok,
    status,
    json: () => Promise.resolve(data),
  });
}

describe('weatherApi: geocodeCity success', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('geocodes a valid city name', async () => {
    const london = {
      id: 1,
      name: 'London',
      country: 'United Kingdom',
      latitude: 51.5,
      longitude: -0.12,
    };
    vi.stubGlobal(
      'fetch',
      vi.fn(() => mockJsonResponse({ results: [london] })),
    );

    await expect(geocodeCity('London')).resolves.toEqual(london);
  });
});

describe('weatherApi: geocodeCity errors', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('throws when city is not found, results is omitted, HTTP fails or format is invalid', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => mockJsonResponse({}, false, 500)),
    );
    await expect(geocodeCity('London')).rejects.toThrow('Failed to fetch city coordinates');

    vi.stubGlobal(
      'fetch',
      vi.fn(() => mockJsonResponse({ results: [] })),
    );
    await expect(geocodeCity('UnknownCity')).rejects.toThrow('City "UnknownCity" not found');

    vi.stubGlobal(
      'fetch',
      vi.fn(() => mockJsonResponse({})),
    );
    await expect(geocodeCity('NoResultsField')).rejects.toThrow('City "NoResultsField" not found');

    vi.stubGlobal(
      'fetch',
      vi.fn(() => mockJsonResponse({ results: [{ id: 'invalid' }] })),
    );
    await expect(geocodeCity('London')).rejects.toThrow('Invalid geocoding response format');
  });
});

describe('weatherApi: fetchCurrentWeather', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('throws on HTTP error, invalid payload or missing current weather', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => mockJsonResponse({}, false, 500)),
    );
    await expect(fetchCurrentWeather(51.5, -0.12)).rejects.toThrow('Failed to fetch weather data');

    vi.stubGlobal(
      'fetch',
      vi.fn(() => mockJsonResponse({ latitude: 'bad', longitude: -0.12 })),
    );
    await expect(fetchCurrentWeather(51.5, -0.12)).rejects.toThrow(
      'Invalid weather response format',
    );

    vi.stubGlobal(
      'fetch',
      vi.fn(() => mockJsonResponse({ latitude: 51.5, longitude: -0.12 })),
    );
    await expect(fetchCurrentWeather(51.5, -0.12)).rejects.toThrow(
      'Current weather data is unavailable',
    );
  });
});

describe('weatherApi: searchCityWeather', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('validates empty city and combines geocoding with current weather', async () => {
    await expect(searchCityWeather('   ', 'metric')).rejects.toThrow('Please enter a city name');

    const fetchMock = vi
      .fn()
      .mockImplementationOnce(() =>
        mockJsonResponse({
          results: [
            {
              id: 2,
              name: 'Berlin',
              country: 'Germany',
              latitude: 52.52,
              longitude: 13.4,
            },
          ],
        }),
      )
      .mockImplementationOnce(() =>
        mockJsonResponse({
          latitude: 52.52,
          longitude: 13.4,
          current: {
            time: '2026-12-14T10:00',
            interval: 900,
            temperature_2m: 18.4,
            weather_code: 2,
          },
        }),
      );
    vi.stubGlobal('fetch', fetchMock);

    const result = await searchCityWeather('Berlin', 'imperial');
    expect(result.name).toBe('Berlin, Germany');
    expect(result.units).toBe('imperial');
    expect(result.weather.tempC).toBe(18.4);
    expect(result.weather.code).toBe(2);
  });
});
