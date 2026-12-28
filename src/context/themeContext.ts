import { createContext } from 'react';
import type { ThemeContextValue } from '../types/shop';

export const ThemeContext = createContext<ThemeContextValue | null>(null);
