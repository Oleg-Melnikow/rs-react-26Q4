import { SavedLocations } from './components/SavedLocations';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { useSavedLocations } from './hooks/useSavedLocations';
import { useWeatherSearch } from './hooks/useWeatherSearch';
import type { SavedLocation, SearchedWeather } from './types/weather';

function createSavedLocation(searched: SearchedWeather): SavedLocation {
  return {
    id: crypto.randomUUID(),
    name: searched.name,
    latitude: searched.latitude,
    longitude: searched.longitude,
    units: searched.units,
    weather: searched.weather,
    status: 'success',
  };
}

function isLocationSaved(locations: SavedLocation[], searched: SearchedWeather | null): boolean {
  if (!searched) {
    return false;
  }

  return locations.some(
    (location) => location.name === searched.name && location.units === searched.units,
  );
}

export function App() {
  const { searchState, search } = useWeatherSearch();
  const {
    locations,
    storageError,
    addLocation,
    removeLocation,
    startRefetch,
    completeRefetch,
    failRefetch,
  } = useSavedLocations();

  const handleSave = (searched: SearchedWeather) => {
    addLocation(createSavedLocation(searched));
  };

  const isCurrentSaved = isLocationSaved(locations, searchState.data);

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar onSearch={search} isLoading={searchState.status === 'loading'} />
      {storageError && <p role="alert">{storageError}</p>}
      {searchState.status === 'loading' && <output>Loading weather...</output>}
      {searchState.error && <p role="alert">{searchState.error}</p>}
      {searchState.status === 'success' && searchState.data && (
        <WeatherCard weather={searchState.data} isSaved={isCurrentSaved} onSave={handleSave} />
      )}
      <SavedLocations
        locations={locations}
        onRefetchStart={startRefetch}
        onRefetchSuccess={completeRefetch}
        onRefetchError={failRefetch}
        onRemove={removeLocation}
      />
    </main>
  );
}
