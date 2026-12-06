import { Link } from 'react-router-dom';
import { Container } from './Container';
import { DesktopNavigation } from './DesktopNavigation';
import { MobileNavigation } from './MobileNavigation';
import { ThemeToggle } from '@/components/controls/ThemeToggle';
import { LanguageSwitcher } from '@/components/controls/LanguageSwitcher';
import { useLocale } from '@/hooks/useLocale';

export function Header() {
  const { localize } = useLocale();
  return (
    <header className="sticky top-0 z-40 border-b border-line/85 bg-surface/95 shadow-[0_1px_0_rgb(var(--color-line)/0.25)] backdrop-blur-xl">
      <Container>
        <div className="relative flex h-16 items-center gap-2 sm:gap-3">
          <Link
            to="/"
            aria-label={localize({ en: 'PS ChemLab home', th: 'หน้าแรก PS ChemLab' })}
            className="mr-auto inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-control py-1 pr-1 font-semibold tracking-tight text-brand transition-opacity hover:opacity-85"
          >
            <img alt="" className="size-9 shrink-0" src="/images/branding/ps-chemlab-mark.svg" />
            <span className="max-[420px]:hidden">PS ChemLab</span>
          </Link>
          <DesktopNavigation />
          <div aria-hidden="true" className="mx-1 hidden h-5 w-px shrink-0 bg-line/80 lg:block" />
          <div className="flex shrink-0 items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
            <MobileNavigation />
          </div>
        </div>
      </Container>
    </header>
  );
}
