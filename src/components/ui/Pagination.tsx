import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/20/solid';
import { useLocale } from '@/hooks/useLocale';

type PageToken = number | 'ellipsis';

function buildPageTokens(current: number, total: number): PageToken[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  if (current <= 3) {
    return [1, 2, 3, 4, 'ellipsis', total];
  }
  if (current >= total - 2) {
    return [1, 'ellipsis', total - 3, total - 2, total - 1, total];
  }
  return [1, 'ellipsis', current - 1, current, current + 1, 'ellipsis', total];
}

export function Pagination({
  page = 1,
  totalPages = 1,
  onPageChange,
  className = '',
}: {
  page?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  className?: string;
}) {
  const { localize } = useLocale();

  if (totalPages <= 1) {
    return null;
  }

  const currentPage = Math.min(Math.max(1, Math.floor(page)), totalPages);
  const tokens = buildPageTokens(currentPage, totalPages);

  const handleSelect = (nextPage: number) => {
    if (!onPageChange || nextPage < 1 || nextPage > totalPages || nextPage === currentPage) {
      return;
    }
    onPageChange(nextPage);
  };

  return (
    <nav
      aria-label={localize({ en: 'Pagination', th: 'การแบ่งหน้า' })}
      className={`flex flex-wrap items-center justify-center gap-1.5 ${className}`}
    >
      <button
        type="button"
        onClick={() => handleSelect(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label={localize({ en: 'Previous page', th: 'หน้าก่อนหน้า' })}
        className="inline-flex min-h-10 items-center gap-1 rounded-control border border-line bg-surface px-3 py-2 text-sm font-medium text-ink shadow-sm transition hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-line disabled:hover:text-ink"
      >
        <ChevronLeftIcon aria-hidden="true" className="size-4" />
        <span className="hidden sm:inline">{localize({ en: 'Previous', th: 'ก่อนหน้า' })}</span>
      </button>

      <ul className="flex flex-wrap items-center gap-1">
        {tokens.map((token, index) => {
          if (token === 'ellipsis') {
            return (
              <li key={`ellipsis-${index}`} aria-hidden="true" className="px-2 text-sm text-muted">
                …
              </li>
            );
          }
          const isCurrent = token === currentPage;
          return (
            <li key={token}>
              <button
                type="button"
                onClick={() => handleSelect(token)}
                aria-current={isCurrent ? 'page' : undefined}
                aria-label={localize({ en: `Page ${token}`, th: `หน้า ${token}` })}
                className={`inline-flex min-h-10 min-w-10 items-center justify-center rounded-control px-3 py-2 text-sm font-medium transition ${
                  isCurrent
                    ? 'bg-brand font-semibold text-white shadow-sm dark:text-slate-950'
                    : 'border border-line bg-surface text-ink shadow-sm hover:border-accent hover:text-accent'
                }`}
              >
                {token}
              </button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={() => handleSelect(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label={localize({ en: 'Next page', th: 'หน้าถัดไป' })}
        className="inline-flex min-h-10 items-center gap-1 rounded-control border border-line bg-surface px-3 py-2 text-sm font-medium text-ink shadow-sm transition hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-line disabled:hover:text-ink"
      >
        <span className="hidden sm:inline">{localize({ en: 'Next', th: 'ถัดไป' })}</span>
        <ChevronRightIcon aria-hidden="true" className="size-4" />
      </button>
    </nav>
  );
}
