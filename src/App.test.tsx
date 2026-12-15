import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

function mockJsonResponse(data: unknown, ok = true) {
  return Promise.resolve({
    ok,
    status: ok ? 200 : 500,
    json: () => Promise.resolve(data),
  });
}

function mockCitySearch(city: string, country: string, tempC: number, code = 0) {
  return vi
    .fn()
    .mockImplementationOnce(() =>
      mockJsonResponse({
        results: [{ id: 1, name: city, country, latitude: 53.9, longitude: 27.56 }],
      }),
    )
    .mockImplementationOnce(() =>
      mockJsonResponse({
        latitude: 53.9,
        longitude: 27.56,
        current: {
          time: '2026-12-14T12:00',
          interval: 900,
          temperature_2m: tempC,
          weather_code: code,
        },
      }),
    );
}

describe('App: search, units, save and remove flow', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('searches city in imperial units, saves it, prevents duplicate save and removes it', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', mockCitySearch('Minsk', 'Belarus', 20, 0));

    render(<App />);
    expect(screen.getByText(/no saved locations yet/iu)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/^city$/iu), '  Minsk  ');
    await user.selectOptions(screen.getByLabelText(/^units$/iu), 'imperial');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByRole('heading', { name: 'Minsk, Belarus' })).toBeInTheDocument();
    expect(screen.getByText('68°F')).toBeInTheDocument();
    expect(screen.getByText('Clear sky')).toBeInTheDocument();

    const saveButton = screen.getByRole('button', { name: /^save$/iu });
    await user.click(saveButton);
    expect(screen.getByRole('button', { name: /^saved$/iu })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /remove/iu }));
    expect(screen.getByText(/no saved locations yet/iu)).toBeInTheDocument();
  });

  it('shows error alert when search fails', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn(() => mockJsonResponse({ results: [] })),
    );

    render(<App />);
    await user.type(screen.getByLabelText(/^city$/iu), 'Atlantis');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByRole('alert')).toHaveTextContent('City "Atlantis" not found');
  });
});

describe('App: saved location refetch', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('refetches saved location weather and handles refetch error', async () => {
    const user = userEvent.setup();
    const fetchMock = mockCitySearch('Paris', 'France', 15, 3);
    fetchMock
      .mockImplementationOnce(() =>
        mockJsonResponse({
          latitude: 53.9,
          longitude: 27.56,
          current: {
            time: '2026-12-14T13:00',
            interval: 900,
            temperature_2m: 22,
            weather_code: 1,
          },
        }),
      )
      .mockImplementationOnce(() => mockJsonResponse({}, false));
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);
    await user.type(screen.getByLabelText(/^city$/iu), 'Paris');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    await user.click(await screen.findByRole('button', { name: /^save$/iu }));

    await user.click(screen.getByRole('button', { name: /refetch/iu }));
    expect(await screen.findByText('22°C')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /refetch/iu }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to fetch weather data');
  });
});

describe('App: ErrorBoundary recovery', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('catches render errors in ErrorBoundary and recovers on Try again', async () => {
    const user = userEvent.setup();
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<App />);
    await user.click(screen.getByRole('button', { name: /simulate error/iu }));

    expect(screen.getByRole('alert')).toHaveTextContent(/something went wrong/iu);
    expect(screen.getByText(/simulated dashboard crash/iu)).toBeInTheDocument();
    expect(consoleSpy).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /try again/iu }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
    });
  });
});

describe('App: request cleanup on unmount', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('aborts in-flight search request when component unmounts', async () => {
    const user = userEvent.setup();
    let capturedSignal: AbortSignal | null | undefined;
    const fetchMock = vi.fn((_url: string, init?: RequestInit) => {
      capturedSignal = init?.signal;
      return new Promise(() => {});
    });
    vi.stubGlobal('fetch', fetchMock);

    const { unmount } = render(<App />);
    await user.type(screen.getByLabelText(/^city$/iu), 'Madrid');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(capturedSignal?.aborted).toBe(false);

    unmount();
    expect(capturedSignal?.aborted).toBe(true);
  });
});
