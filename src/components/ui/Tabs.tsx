import { useRef, type KeyboardEvent } from 'react';
import { useLocale } from '@/hooks/useLocale';

export function Tabs({
  items,
  active,
  onChange,
  ariaLabel,
}: {
  items: string[];
  active: string;
  onChange: (item: string) => void;
  ariaLabel?: string;
}) {
  const { localize } = useLocale();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (items.length === 0) return;

    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % items.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + items.length) % items.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = items.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    const nextItem = items[nextIndex];
    onChange(nextItem);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel ?? localize({ en: 'Sections', th: 'หมวดย่อย' })}
      className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-card border border-line bg-canvas/80 p-1 shadow-sm dark:bg-surface/80"
    >
      {items.map((item, index) => {
        const isActive = active === item;
        return (
          <button
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            key={item}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(item)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className="whitespace-nowrap rounded-control px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:bg-surface/80 hover:text-ink aria-selected:bg-brand aria-selected:font-semibold aria-selected:text-white aria-selected:shadow-sm dark:aria-selected:text-slate-950"
          >
            {item}
          </button>
        );
      })}
    </div>
  );
}
