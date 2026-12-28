import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeToggle } from '../components/ThemeToggle/ThemeToggle';
import { ensureMatchMediaMock } from '../test/renderWithProviders';
import { ThemeProvider } from './ThemeProvider';
import { useTheme } from './useTheme';

function BrokenConsumer() {
  useTheme();
  return null;
}

function StorageStatusProbe() {
  const { storageError, toggleTheme } = useTheme();
  return (
    <div>
      <span>{storageError ? 'error' : 'ok'}</span>
      <button type="button" onClick={toggleTheme}>
        Toggle
      </button>
    </div>
  );
}

describe('ThemeProvider and ThemeToggle', () => {
  beforeEach(() => {
    ensureMatchMediaMock();
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    vi.restoreAllMocks();
  });

  it('restores saved theme from localStorage and toggles theme on click', () => {
    localStorage.setItem('mini-shop-theme', 'dark');

    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );

    expect(document.documentElement.dataset.theme).toBe('dark');

    const toggleButton = screen.getByRole('button', {
      name: /switch to light theme/iu,
    });
    fireEvent.click(toggleButton);

    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem('mini-shop-theme')).toBe('light');
  });

  it('sets storageError when localStorage.setItem throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage disabled');
    });

    render(
      <ThemeProvider>
        <StorageStatusProbe />
      </ThemeProvider>,
    );

    expect(screen.getByText('ok')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));
    expect(screen.getByText('error')).toBeInTheDocument();
  });
});

describe('useTheme', () => {
  it('throws an error when used outside ThemeProvider', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<BrokenConsumer />)).toThrow(
      'useTheme must be used within a ThemeProvider',
    );

    consoleSpy.mockRestore();
  });
});
