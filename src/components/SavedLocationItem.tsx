import { useLocationRefetch } from '../hooks/useLocationRefetch';
import type { SavedLocation, WeatherInfo } from '../types/weather';
import { Button } from './Button';
import { Loader } from './Loader';
import { LocationWeatherDetails } from './LocationWeatherDetails';

interface SavedLocationItemProps {
  location: SavedLocation;
  onRefetchStart: (id: string) => void;
  onRefetchSuccess: (id: string, weather: WeatherInfo) => void;
  onRefetchError: (id: string, error: string) => void;
  onRemove: (id: string) => void;
}

export function SavedLocationItem({
  location,
  onRefetchStart,
  onRefetchSuccess,
  onRefetchError,
  onRemove,
}: SavedLocationItemProps) {
  const { id, name, units, weather, status, error } = location;
  const isLoading = status === 'loading';
  const handleRefetch = useLocationRefetch({
    location,
    onRefetchStart,
    onRefetchSuccess,
    onRefetchError,
  });

  return (
    <li className="location-item">
      <h3>{name}</h3>
      {weather && <LocationWeatherDetails weather={weather} units={units} />}
      {isLoading && <Loader label="Updating..." />}
      {status === 'error' && error && <p role="alert">{error}</p>}
      <div>
        <Button
          onClick={handleRefetch}
          disabled={isLoading}
          label={isLoading ? 'Refetching...' : 'Refetch'}
        />
        <Button disabled={isLoading} onClick={() => onRemove(id)} label="Remove" />
      </div>
    </li>
  );
}
