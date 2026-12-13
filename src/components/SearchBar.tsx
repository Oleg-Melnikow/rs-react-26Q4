import { useState, type SubmitEvent } from 'react';
import type { Units } from '../types/weather';
import { Button } from './Button';

interface SearchBarProps {
  onSearch: (city: string, units: Units) => void;
  isLoading: boolean;
}

const UNIT_OPTIONS: ReadonlyArray<{ value: Units; label: string }> = [
  { value: 'metric', label: 'Metric (°C)' },
  { value: 'imperial', label: 'Imperial (°F)' },
];

function isValidUnits(value: string): value is Units {
  return value === 'metric' || value === 'imperial';
}

export function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const trimmedCity = city.trim();
  const isSubmitDisabled = isLoading || trimmedCity.length === 0;
  const buttonLabel = isLoading ? 'Searching...' : 'Search';

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (trimmedCity) {
      onSearch(trimmedCity, units);
    }
  };

  return (
    <form onSubmit={handleSubmit} aria-label="City weather search">
      <div>
        <label htmlFor="city-input">City</label>
        <input
          id="city-input"
          type="text"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Enter city name..."
        />
      </div>
      <div>
        <label htmlFor="units-select">Units</label>
        <select
          id="units-select"
          value={units}
          onChange={(event) => {
            if (isValidUnits(event.target.value)) {
              setUnits(event.target.value);
            }
          }}
        >
          {UNIT_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <Button type="submit" disabled={isSubmitDisabled} label={buttonLabel} />
    </form>
  );
}
