import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage: initialization and updates', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('uses initialValue when key is absent and persists updates', () => {
    const { result } = renderHook(() => useLocalStorage<string[]>('test-cities', []));

    expect(result.current[0]).toEqual([]);
    expect(result.current[2]).toBeNull();

    act(() => {
      result.current[1](['Minsk']);
    });

    expect(result.current[0]).toEqual(['Minsk']);
    expect(window.localStorage.getItem('test-cities')).toBe('["Minsk"]');
  });

  it('reads valid stored JSON and falls back on invalid JSON or failed validator', () => {
    window.localStorage.setItem('valid-key', JSON.stringify(['Berlin']));
    const validHook = renderHook(() => useLocalStorage<string[]>('valid-key', [], Array.isArray));
    expect(validHook.result.current[0]).toEqual(['Berlin']);

    window.localStorage.setItem('broken-key', '{invalid-json');
    const brokenHook = renderHook(() => useLocalStorage<string[]>('broken-key', ['Fallback']));
    expect(brokenHook.result.current[0]).toEqual(['Fallback']);

    window.localStorage.setItem('wrong-type', JSON.stringify(123));
    const wrongTypeHook = renderHook(() =>
      useLocalStorage<string[]>('wrong-type', ['Fallback'], Array.isArray),
    );
    expect(wrongTypeHook.result.current[0]).toEqual(['Fallback']);
  });
});

describe('useLocalStorage: key changes and quota errors', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('re-reads value from new key without overwriting it with previous key state', () => {
    window.localStorage.setItem('key-a', JSON.stringify('Alpha'));
    window.localStorage.setItem('key-b', JSON.stringify('Beta'));

    const { result, rerender } = renderHook(
      ({ storageKey }) => useLocalStorage(storageKey, 'Default'),
      { initialProps: { storageKey: 'key-a' } },
    );
    expect(result.current[0]).toBe('Alpha');

    rerender({ storageKey: 'key-b' });
    expect(result.current[0]).toBe('Beta');
    expect(window.localStorage.getItem('key-b')).toBe('"Beta"');
  });

  it('exposes storageError when localStorage.setItem throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    const { result } = renderHook(() => useLocalStorage('quota-key', 0));
    act(() => {
      result.current[1](42);
    });

    expect(result.current[0]).toBe(42);
    expect(result.current[2]).toBe('QuotaExceededError');
  });
});
