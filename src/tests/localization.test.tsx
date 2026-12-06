import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { LocaleProvider } from '@/app/providers/LocaleProvider';
import { useLocale } from '@/hooks/useLocale';

function LocaleProbe() {
  const { locale, setLocale, localize, t } = useLocale();
  return (
    <div>
      <span data-testid="locale-code">{locale}</span>
      <span data-testid="localized-text">{localize({ en: 'Chemistry', th: 'เคมี' })}</span>
      <span data-testid="translated-action">{t('actions.search')}</span>
      <span data-testid="fallback-text">{t('nonexistent.translation.key', 'Custom fallback')}</span>
      <button type="button" onClick={() => setLocale(locale === 'en' ? 'th' : 'en')}>
        Switch locale
      </button>
    </div>
  );
}

describe('LocaleProvider', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
  });

  it('switches locale, updates html lang, localizes text, and resolves t() keys with fallback', () => {
    render(
      <LocaleProvider>
        <LocaleProbe />
      </LocaleProvider>,
    );

    expect(screen.getByTestId('locale-code')).toHaveTextContent('en');
    expect(screen.getByTestId('localized-text')).toHaveTextContent('Chemistry');
    expect(screen.getByTestId('translated-action')).toHaveTextContent('Search');
    expect(screen.getByTestId('fallback-text')).toHaveTextContent('Custom fallback');
    expect(document.documentElement.lang).toBe('en');

    fireEvent.click(screen.getByRole('button', { name: 'Switch locale' }));

    expect(screen.getByTestId('locale-code')).toHaveTextContent('th');
    expect(screen.getByTestId('localized-text')).toHaveTextContent('เคมี');
    expect(screen.getByTestId('translated-action')).toHaveTextContent('ค้นหา');
    expect(document.documentElement.lang).toBe('th');
    expect(localStorage.getItem('ps-chemlab-locale')).toBe('"th"');
  });
});
