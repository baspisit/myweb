import { useMemo, useState } from 'react';
import { ArrowDownTrayIcon, ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline';
import { CategoryFilter } from '@/components/controls/CategoryFilter';
import { Container } from '@/components/layout/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { ContentCard } from '@/components/ui/ContentCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SearchBar } from '@/components/ui/SearchBar';
import { SecondaryButton } from '@/components/ui/SecondaryButton';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useLocale } from '@/hooks/useLocale';
import downloads from '@/data/downloads.json';

function extractCourseContext(id: string): string | null {
  const match = id.match(/^course-(\d{7})-/);
  return match ? match[1] : null;
}

export default function DownloadsPage() {
  const { locale, localize, t } = useLocale();
  const tr = (key: string, en: string, th: string) =>
    t ? t(key, locale === 'th' ? th : en) : locale === 'th' ? th : en;

  const title = tr('downloads.title', 'Downloads', 'ดาวน์โหลด');
  const description = tr(
    'downloads.description',
    'Teaching materials, forms, and downloadable chemistry resources.',
    'เอกสารประกอบการสอน แบบฟอร์ม และสื่อการเรียนรู้เคมี',
  );
  useDocumentTitle(title, description);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');

  const categories = useMemo(
    () => [...new Set(downloads.map((item) => item.category))].sort(),
    [],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return downloads.filter((item) => {
      if (category && item.category !== category) return false;
      if (!term) return true;
      const courseCode = extractCourseContext(item.id) ?? '';
      const haystack = [
        localize(item.title),
        item.description ? localize(item.description) : '',
        item.category,
        item.file.extension,
        courseCode,
      ]
        .join(' ')
        .toLocaleLowerCase();
      return haystack.includes(term);
    });
  }, [category, localize, query]);

  const showingText = tr(
    'downloads.showingCount',
    'Showing {shown} of {total} resources',
    'แสดง {shown} จาก {total} รายการ',
  )
    .replace('{shown}', String(filtered.length))
    .replace('{total}', String(downloads.length));

  const courseLabel = tr('common.course', 'Course', 'รายวิชา');

  return (
    <>
      <PageHeader
        description={description}
        eyebrow={tr('downloads.eyebrow', 'Resources', 'ทรัพยากร')}
        title={title}
      />
      <Section>
        <Container>
          {downloads.length > 0 && (
            <>
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
                <SearchBar
                  aria-label={tr('downloads.searchLabel', 'Search downloads', 'ค้นหาไฟล์ดาวน์โหลด')}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={tr(
                    'downloads.searchPlaceholder',
                    'Search materials, descriptions, or courses',
                    'ค้นหาชื่อเอกสาร คำอธิบาย หรือรายวิชา',
                  )}
                  value={query}
                />
                <CategoryFilter categories={categories} onChange={setCategory} value={category} />
              </div>
              <p aria-live="polite" className="mt-4 text-sm text-muted">
                {showingText}
              </p>
            </>
          )}

          {filtered.length ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((item) => {
                const isLocal = item.file.path.startsWith('/');
                const courseCode = extractCourseContext(item.id);
                return (
                  <ContentCard className="flex h-full flex-col" key={item.id}>
                    <div className="flex items-start justify-between gap-3">
                      <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
                        {isLocal ? (
                          <ArrowDownTrayIcon aria-hidden="true" className="size-6" />
                        ) : (
                          <ArrowTopRightOnSquareIcon aria-hidden="true" className="size-6" />
                        )}
                      </span>
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {courseCode && (
                          <Badge tone="brand">
                            {courseLabel} {courseCode}
                          </Badge>
                        )}
                        <Badge tone="neutral">{item.category}</Badge>
                        <Badge tone="accent">{item.file.extension.toUpperCase()}</Badge>
                      </div>
                    </div>
                    <h2 className="mt-5 text-lg font-semibold">{localize(item.title)}</h2>
                    {item.description && (
                      <p className="mt-2 flex-1 text-sm leading-6 text-muted">
                        {localize(item.description)}
                      </p>
                    )}
                    <div className="mt-6">
                      {isLocal ? (
                        <PrimaryButton className="w-full" download href={item.file.path}>
                          {tr('downloads.downloadFile', 'Download file', 'ดาวน์โหลดไฟล์')}{' '}
                          <ArrowDownTrayIcon aria-hidden="true" className="size-4" />
                        </PrimaryButton>
                      ) : (
                        <PrimaryButton
                          className="w-full"
                          href={item.file.path}
                          rel="noreferrer"
                          target="_blank"
                        >
                          {tr('downloads.openExternal', 'Open external resource', 'เปิดลิงก์ภายนอก')}{' '}
                          <ArrowTopRightOnSquareIcon aria-hidden="true" className="size-4" />
                        </PrimaryButton>
                      )}
                    </div>
                  </ContentCard>
                );
              })}
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState
                action={
                  (query || category) && (
                    <SecondaryButton
                      onClick={() => {
                        setQuery('');
                        setCategory('');
                      }}
                    >
                      {tr('actions.clearFilters', 'Clear filters', 'ล้างตัวกรอง')}
                    </SecondaryButton>
                  )
                }
                description={tr(
                  'downloads.emptyDescription',
                  'Try adjusting your search or category filter.',
                  'ลองปรับคำค้นหาหรือตัวกรองหมวดหมู่',
                )}
                title={tr('downloads.emptyTitle', 'No downloads found', 'ไม่พบรายการดาวน์โหลด')}
              />
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
