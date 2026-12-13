import { useCallback, useState } from 'react';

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
  const [storageError, setStorageError] = useState<string | null>(null);

  if (key !== prevKey) {
    setPrevKey(key);
    setStoredValue(readFromStorage(key, initialValue, validate));
    setStorageError(null);
  }

  const setValue = useCallback(
    (valueOrUpdater: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const nextValue =
          typeof valueOrUpdater === 'function'
            ? (valueOrUpdater as (prevState: T) => T)(prev)
            : valueOrUpdater;

        if (typeof window !== 'undefined') {
          try {
            window.localStorage.setItem(key, JSON.stringify(nextValue));
            setStorageError(null);
          } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Failed to save to storage';
            setStorageError(message);
          }
        }

        return nextValue;
      });
    },
    [key],
  );

  return [storedValue, setValue, storageError] as const;
}
