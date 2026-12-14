import type { SearchedWeather } from '../types/weather';
import { Button } from './Button';
import { LocationWeatherDetails } from './LocationWeatherDetails';

interface WeatherCardProps {
  weather: SearchedWeather;
  isSaved: boolean;
  onSave: (weather: SearchedWeather) => void;
}

export function WeatherCard({ weather, isSaved, onSave }: WeatherCardProps) {
  const { name, units, weather: metrics } = weather;

  const handleSave = () => onSave(weather);

  return (
    <section aria-label="Current weather" className="current-weather">
      <h2>{name}</h2>
      <LocationWeatherDetails weather={metrics} units={units} />
      <Button onClick={handleSave} disabled={isSaved} label={isSaved ? 'Saved' : 'Save'} />
    </section>
  );
}
