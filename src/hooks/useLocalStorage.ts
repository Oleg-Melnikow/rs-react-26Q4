import { useEffect, useState } from 'react';

function readFromStorage<T>(
  key: string,
  initialValue: T,
  validate?: (value: unknown) => value is T,
): T {
  if (typeof window === 'undefined') {
    return initialValue;
  }

  try {
    const serializedValue = window.localStorage.getItem(key);
    if (serializedValue === null) {
      return initialValue;
    }

    const parsed: unknown = JSON.parse(serializedValue);
    if (validate && !validate(parsed)) {
      return initialValue;
    }

    return parsed as T;
  } catch {
    return initialValue;
  }
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  validate?: (value: unknown) => value is T,
) {
  const [prevKey, setPrevKey] = useState(key);
  const [storedValue, setStoredValue] = useState<T>(() =>
    readFromStorage(key, initialValue, validate),
  );

  if (key !== prevKey) {
    setPrevKey(key);
    setStoredValue(readFromStorage(key, initialValue, validate));
  }

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {}
  }, [key, storedValue]);

  return [storedValue, setStoredValue] as const;
}
