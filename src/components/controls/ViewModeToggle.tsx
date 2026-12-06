import { Squares2X2Icon, Bars3Icon } from '@heroicons/react/24/outline';
import { useLocale } from '@/hooks/useLocale';

export function ViewModeToggle({
  mode,
  onChange,
}: {
  mode: 'grid' | 'list';
  onChange: (mode: 'grid' | 'list') => void;
}) {
  const { localize } = useLocale();
  return (
    <div
      role="group"
      aria-label={localize({ en: 'View mode', th: 'รูปแบบการแสดงผล' })}
      className="inline-flex overflow-hidden rounded-control border border-line bg-surface shadow-sm"
    >
      <button
        type="button"
        aria-label={localize({ en: 'Grid view', th: 'มุมมองแบบตาราง' })}
        onClick={() => onChange('grid')}
        className={`p-2.5 transition ${
          mode === 'grid'
            ? 'bg-brand text-white dark:text-slate-950'
            : 'text-muted hover:bg-canvas hover:text-ink'
        }`}
        aria-pressed={mode === 'grid'}
      >
        <Squares2X2Icon aria-hidden="true" className="size-5" />
      </button>
      <button
        type="button"
        aria-label={localize({ en: 'List view', th: 'มุมมองแบบรายการ' })}
        onClick={() => onChange('list')}
        className={`border-l border-line p-2.5 transition ${
          mode === 'list'
            ? 'bg-brand text-white dark:text-slate-950'
            : 'text-muted hover:bg-canvas hover:text-ink'
        }`}
        aria-pressed={mode === 'list'}
      >
        <Bars3Icon aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
}
