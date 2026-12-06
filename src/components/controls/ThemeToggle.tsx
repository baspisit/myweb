import { MoonIcon, SunIcon } from '@heroicons/react/24/outline';
import { useTheme } from '@/hooks/useTheme';
import { useLocale } from '@/hooks/useLocale';
import { IconButton } from '@/components/ui/IconButton';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const { localize } = useLocale();
  const dark = theme === 'dark';
  const label = dark
    ? localize({ en: 'Switch to light mode', th: 'เปลี่ยนเป็นโหมดสว่าง' })
    : localize({ en: 'Switch to dark mode', th: 'เปลี่ยนเป็นโหมดมืด' });

  return (
    <IconButton
      aria-label={label}
      title={label}
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      className="shrink-0"
    >
      {dark ? <SunIcon aria-hidden="true" className="size-5" /> : <MoonIcon aria-hidden="true" className="size-5" />}
    </IconButton>
  );
}
