import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { useTheme } from '@/hooks/useTheme';

function ThemeProbe() {
  const { theme, setTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme-value">{theme}</span>
      <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
        Toggle theme
      </button>
    </div>
  );
}

describe('ThemeProvider', () => {
  let changeListener: ((event: MediaQueryListEvent) => void) | null = null;
  let matchesDark = false;

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    matchesDark = false;
    changeListener = null;

    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation((query: string) => ({
        matches: matchesDark,
        media: query,
        onchange: null,
        addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
          changeListener = listener;
        },
        removeEventListener: () => {
          changeListener = null;
        },
        dispatchEvent: () => true,
      })),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('toggles theme, updates documentElement.dark class, and persists preference', () => {
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('theme-value')).toHaveTextContent('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: 'Toggle theme' }));

    expect(screen.getByTestId('theme-value')).toHaveTextContent('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('ps-chemlab-theme')).toBe('"dark"');
  });

  it('follows prefers-color-scheme changes only when no explicit preference is stored', () => {
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('theme-value')).toHaveTextContent('light');

    act(() => {
      changeListener?.({ matches: true } as MediaQueryListEvent);
    });
    expect(screen.getByTestId('theme-value')).toHaveTextContent('dark');
    expect(localStorage.getItem('ps-chemlab-theme')).toBeNull();

    // User sets an explicit preference -> subsequent OS changes should not override it
    fireEvent.click(screen.getByRole('button', { name: 'Toggle theme' }));
    expect(screen.getByTestId('theme-value')).toHaveTextContent('light');

    act(() => {
      changeListener?.({ matches: true } as MediaQueryListEvent);
    });
    expect(screen.getByTestId('theme-value')).toHaveTextContent('light');
  });
});
