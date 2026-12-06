import { useLocale } from '@/hooks/useLocale';
import { Select } from '@/components/ui/Select';

export function LanguageSwitcher() {
  const { locale, setLocale, localize } = useLocale();
  return (
    <Select
      aria-label={localize({ en: 'Language', th: 'ภาษา' })}
      value={locale}
      onChange={(event) => setLocale(event.target.value as 'en' | 'th')}
      className="shrink-0"
    >
      <option value="en">EN</option>
      <option value="th">ไทย</option>
    </Select>
  );
}
