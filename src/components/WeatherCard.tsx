import type { SearchedWeather } from '../types/weather';
import {
  formatTemperature,
  formatUpdatedTime,
  getWeatherDescription,
} from '../utils/weatherFormat';

interface WeatherCardProps {
  weather: SearchedWeather;
  isSaved: boolean;
  onSave: (weather: SearchedWeather) => void;
}

export function WeatherCard({ weather, isSaved, onSave }: WeatherCardProps) {
  const { name, units, weather: metrics } = weather;

  const handleSave = () => {
    onSave(weather);
  };

  return (
    <section aria-label="Current weather">
      <h2>{name}</h2>
      <p>{formatTemperature(metrics.tempC, units)}</p>
      <p>{getWeatherDescription(metrics.code)}</p>
      <p>Updated at: {formatUpdatedTime(metrics.fetchedAt)}</p>
      <button type="button" onClick={handleSave} disabled={isSaved}>
        {isSaved ? 'Saved' : 'Save'}
      </button>
    </section>
  );
}
