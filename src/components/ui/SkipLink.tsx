import { useLocale } from '@/hooks/useLocale';

export function SkipLink() {
  const { localize } = useLocale();
  return (
    <a
      href="#main-content"
      className="fixed left-4 top-4 z-50 -translate-y-24 rounded-control bg-brand px-4 py-2 text-sm font-semibold text-white shadow-md transition-transform focus:translate-y-0 dark:text-slate-950"
    >
      {localize({ en: 'Skip to main content', th: 'ข้ามไปยังเนื้อหาหลัก' })}
    </a>
  );
}
