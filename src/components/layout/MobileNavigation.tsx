import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { NavLink, useLocation } from 'react-router-dom';
import navigationData from '@/data/navigation.json';
import { useLocale } from '@/hooks/useLocale';
import { IconButton } from '@/components/ui/IconButton';

type NavLabel = { en: string; th: string };
type NavLinkItem = { id: string; label: NavLabel; path: string };
type NavGroupItem = { id: string; label: NavLabel; children: NavLinkItem[] };
type NavEntry = NavLinkItem | NavGroupItem;

const navigation = navigationData as NavEntry[];

function isGroup(entry: NavEntry): entry is NavGroupItem {
  return 'children' in entry;
}

export function MobileNavigation() {
  const [open, setOpen] = useState(false);
  const { localize } = useLocale();
  const location = useLocation();
  const drawerId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  const closeAndRestoreFocus = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => {
      toggleRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeAndRestoreFocus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, closeAndRestoreFocus]);

  const linkClassName = ({ isActive }: { isActive: boolean }) =>
    `block rounded-control px-3 py-2.5 text-sm font-medium transition ${
      isActive ? 'bg-brand/10 font-semibold text-brand' : 'text-muted hover:bg-canvas hover:text-ink'
    }`;

  return (
    <div className="lg:hidden">
      <IconButton
        ref={toggleRef}
        aria-label={
          open
            ? localize({ en: 'Close menu', th: 'ปิดเมนู' })
            : localize({ en: 'Open menu', th: 'เปิดเมนู' })
        }
        aria-expanded={open}
        aria-controls={drawerId}
        onClick={() => setOpen((prev) => !prev)}
      >
        {open ? (
          <XMarkIcon aria-hidden="true" className="size-5" />
        ) : (
          <Bars3Icon aria-hidden="true" className="size-5" />
        )}
      </IconButton>

      {open && (
        <>
          <div
            aria-hidden="true"
            onClick={closeAndRestoreFocus}
            className="fixed left-0 right-0 top-16 z-30 h-[100dvh] bg-slate-950/40 backdrop-blur-sm"
          />
          <nav
            id={drawerId}
            aria-label={localize({ en: 'Mobile navigation', th: 'เมนูนำทางสำหรับมือถือ' })}
            className="fixed left-0 right-0 top-16 z-40 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-surface p-4 shadow-raised"
          >
            <div className="space-y-1">
              {navigation.map((entry) =>
                isGroup(entry) ? (
                  <div key={entry.id} className="mt-3 border-t border-line pt-3">
                    <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted">
                      {localize(entry.label)}
                    </p>
                    <div className="space-y-1">
                      {entry.children.map((child) => (
                        <NavLink
                          key={child.id}
                          to={child.path}
                          onClick={() => setOpen(false)}
                          className={linkClassName}
                        >
                          {localize(child.label)}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                ) : (
                  <NavLink
                    key={entry.id}
                    to={entry.path}
                    end={entry.path === '/'}
                    onClick={() => setOpen(false)}
                    className={linkClassName}
                  >
                    {localize(entry.label)}
                  </NavLink>
                ),
              )}
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
