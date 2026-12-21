import { useState, type ChangeEvent } from 'react';
import { Button } from '../Button/Button';
import styles from './SearchForm.module.css';

interface SearchFormProps {
  initialQuery: string;
  onSearch: (query: string) => void;
}

export function SearchForm({ initialQuery, onSearch }: SearchFormProps) {
  const [value, setValue] = useState(initialQuery);

  const handleSubmit = (event: ChangeEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(value);
  };

  const handleClear = () => {
    setValue('');
    onSearch('');
  };

  return (
    <search>
      <form onSubmit={handleSubmit} className={styles.form}>
        <label htmlFor="character-search" className={styles.label}>
          Search characters
        </label>
        <input
          id="character-search"
          type="search"
          className={styles.input}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Enter name (e.g. Rick)"
        />
        <Button type="submit" variant="primary" label="Search" />
        {initialQuery && <Button label="Clear" onClick={handleClear} />}
      </form>
    </search>
  );
}
