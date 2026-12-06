import { useCallback, useEffect, useRef, useState } from 'react';

type Validator<T> = (value: unknown) => value is T;

function readStoredValue<T>(key: string, initialValue: T, validator?: Validator<T>): T {
  if (typeof window === 'undefined') {
    return initialValue;
  }
  try {
    const stored = window.localStorage.getItem(key);
    if (stored === null) {
      return initialValue;
    }
    const parsed: unknown = JSON.parse(stored);
    if (validator && !validator(parsed)) {
      return initialValue;
    }
    return parsed as T;
  } catch {
    return initialValue;
  }
}

export function useLocalStorage<T>(key: string, initialValue: T, validator?: Validator<T>) {
  const initialValueRef = useRef(initialValue);
  const validatorRef = useRef(validator);
  initialValueRef.current = initialValue;
  validatorRef.current = validator;

  const [value, setValue] = useState<T>(() => readStoredValue(key, initialValue, validator));

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === 'function' ? (next as (prev: T) => T)(prev) : next;
        if (typeof window !== 'undefined') {
          try {
            window.localStorage.setItem(key, JSON.stringify(resolved));
          } catch {
            // Ignore quota or private-browsing storage errors
          }
        }
        return resolved;
      });
    },
    [key],
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== key) return;
      if (event.newValue === null) {
        setValue(initialValueRef.current);
        return;
      }
      try {
        const parsed: unknown = JSON.parse(event.newValue);
        if (!validatorRef.current || validatorRef.current(parsed)) {
          setValue(parsed as T);
        } else {
          setValue(initialValueRef.current);
        }
      } catch {
        setValue(initialValueRef.current);
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [key]);

  return [value, update] as const;
}
