import { useLocale } from '@/hooks/useLocale';

export function LoadingState() {
  const { localize } = useLocale();
  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-pulse motion-reduce:animate-none py-16 text-center text-sm font-medium text-muted"
    >
      {localize({ en: 'Loading…', th: 'กำลังโหลด…' })}
    </div>
  );
}
