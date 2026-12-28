import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Theme } from '../types/shop';
import { ThemeContext } from './themeContext';

const STORAGE_KEY = 'mini-shop-theme';

function getInitialTheme(): Theme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Fallback на системную тему при недоступном localStorage
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const nextTheme = prev === 'light' ? 'dark' : 'light';
      try {
        localStorage.setItem(STORAGE_KEY, nextTheme);
        setStorageError(false);
      } catch {
        setStorageError(true);
      }
      return nextTheme;
    });
  }, []);

  const value = useMemo(
    () => ({ theme, storageError, toggleTheme }),
    [theme, storageError, toggleTheme],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
}
