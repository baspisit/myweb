import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronDownIcon } from '@heroicons/react/20/solid';
import { NavLink, useLocation } from 'react-router-dom';
import navigationData from '@/data/navigation.json';
import { useLocale } from '@/hooks/useLocale';

type NavLabel = { en: string; th: string };
type NavLinkItem = { id: string; label: NavLabel; path: string };
type NavGroupItem = { id: string; label: NavLabel; children: NavLinkItem[] };
type NavEntry = NavLinkItem | NavGroupItem;

const navigation = navigationData as NavEntry[];

function isGroup(entry: NavEntry): entry is NavGroupItem {
  return 'children' in entry;
}

function DesktopDropdown({ group }: { group: NavGroupItem }) {
  const { localize } = useLocale();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const isChildActive = group.children.some(
    (child) =>
      location.pathname === child.path ||
      (child.path !== '/' && location.pathname.startsWith(`${child.path}/`)),
  );

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const focusItem = (index: number) => {
    requestAnimationFrame(() => {
      itemRefs.current[index]?.focus();
    });
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      focusItem(0);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      focusItem(group.children.length - 1);
    }
  };

  const handleMenuItemKeyDown = (event: KeyboardEvent<HTMLAnchorElement>, index: number) => {
    const lastIndex = group.children.length - 1;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusItem(index === lastIndex ? 0 : index + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusItem(index === 0 ? lastIndex : index - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusItem(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusItem(lastIndex);
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  };

  const highlighted = isChildActive || open;

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        className={`relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-control px-3 py-2 text-sm font-medium transition-colors ${
          highlighted
            ? 'bg-brand/10 font-semibold text-brand ring-1 ring-inset ring-brand/15'
            : 'text-muted hover:bg-canvas hover:text-ink'
        }`}
      >
        <span>{localize(group.label)}</span>
        <ChevronDownIcon
          aria-hidden="true"
          className={`size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
            open ? 'rotate-180 text-brand' : highlighted ? 'text-brand' : 'text-muted'
          }`}
        />
        {isChildActive && (
          <span
            aria-hidden="true"
            className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-accent"
          />
        )}
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={localize(group.label)}
          className="absolute right-0 top-full z-50 mt-2 w-60 rounded-card border border-line/90 bg-surface/95 p-1.5 shadow-raised ring-1 ring-ink/5 backdrop-blur-md dark:ring-white/10"
        >
          {group.children.map((child, index) => (
            <NavLink
              key={child.id}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              to={child.path}
              role="menuitem"
              onClick={() => setOpen(false)}
              onKeyDown={(event) => handleMenuItemKeyDown(event, index)}
              className={({ isActive }) =>
                `flex items-center justify-between whitespace-nowrap rounded-control px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand/10 font-semibold text-brand'
                    : 'text-ink hover:bg-canvas hover:text-accent'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{localize(child.label)}</span>
                  {isActive && (
                    <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

export function DesktopNavigation() {
  const { localize } = useLocale();
  return (
    <nav
      aria-label={localize({ en: 'Primary navigation', th: 'เมนูนำทางหลัก' })}
      className="hidden items-center gap-1 lg:flex"
    >
      {navigation.map((entry) =>
        isGroup(entry) ? (
          <DesktopDropdown key={entry.id} group={entry} />
        ) : (
          <NavLink
            key={entry.id}
            to={entry.path}
            end={entry.path === '/'}
            className={({ isActive }) =>
              `relative whitespace-nowrap rounded-control px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-brand/10 font-semibold text-brand ring-1 ring-inset ring-brand/15'
                  : 'text-muted hover:bg-canvas hover:text-ink'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span>{localize(entry.label)}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-accent"
                  />
                )}
              </>
            )}
          </NavLink>
        ),
      )}
    </nav>
  );
}
