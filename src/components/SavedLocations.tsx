import type { SavedLocation, WeatherInfo } from '../types/weather';
import { SavedLocationItem } from './SavedLocationItem';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRefetchStart: (id: string) => void;
  onRefetchSuccess: (id: string, weather: WeatherInfo) => void;
  onRefetchError: (id: string, error: string) => void;
  onRemove: (id: string) => void;
}

export function SavedLocations({
  locations,
  onRefetchStart,
  onRefetchSuccess,
  onRefetchError,
  onRemove,
}: SavedLocationsProps) {
  return (
    <section aria-label="Saved locations">
      <h2>Saved Locations</h2>
      {locations.length === 0 ? (
        <p>No saved locations yet. Search for a city and click Save.</p>
      ) : (
        <ul>
          {locations.map((location) => (
            <SavedLocationItem
              key={location.id}
              location={location}
              onRefetchStart={onRefetchStart}
              onRefetchSuccess={onRefetchSuccess}
              onRefetchError={onRefetchError}
              onRemove={onRemove}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
