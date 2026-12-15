import type { Units, WeatherInfo } from '../types/weather';
import {
  formatTemperature,
  formatUpdatedTime,
  getWeatherDescription,
} from '../utils/weatherFormat';

interface LocationWeatherDetailsProps {
  weather: WeatherInfo;
  units: Units;
}

export function LocationWeatherDetails({ weather, units }: LocationWeatherDetailsProps) {
  return (
    <div className="weather-details">
      <p>{formatTemperature(weather.tempC, units)}</p>
      <p>{getWeatherDescription(weather.code)}</p>
      <p>Updated at: {formatUpdatedTime(weather.fetchedAt)}</p>
    </div>
  );
}
