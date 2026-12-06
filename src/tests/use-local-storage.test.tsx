import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLocalStorage } from '@/hooks/useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('recovers gracefully from corrupted JSON in localStorage', () => {
    localStorage.setItem('test-key', '{bad-json');
    const { result } = renderHook(() => useLocalStorage('test-key', 'fallback'));
    expect(result.current[0]).toBe('fallback');
  });

  it('rejects values failing validator and uses initialValue', () => {
    localStorage.setItem('mode', JSON.stringify('unexpected'));
    const isMode = (v: unknown): v is 'a' | 'b' => v === 'a' || v === 'b';
    const { result } = renderHook(() => useLocalStorage<'a' | 'b'>('mode', 'a', isMode));
    expect(result.current[0]).toBe('a');
  });

  it('survives localStorage read/write throwing in restricted privacy mode', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });

    const { result } = renderHook(() => useLocalStorage('private-key', 'initial'));
    expect(result.current[0]).toBe('initial');

    act(() => {
      result.current[1]('updated');
    });
    expect(result.current[0]).toBe('updated');
  });

  it('syncs state when cross-tab storage event fires', () => {
    const isTheme = (v: unknown): v is 'light' | 'dark' => v === 'light' || v === 'dark';
    const { result } = renderHook(() => useLocalStorage<'light' | 'dark'>('sync-key', 'light', isTheme));

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', { key: 'sync-key', newValue: JSON.stringify('dark') }),
      );
    });
    expect(result.current[0]).toBe('dark');

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', { key: 'sync-key', newValue: '{corrupted' }),
      );
    });
    expect(result.current[0]).toBe('light');
  });
});
