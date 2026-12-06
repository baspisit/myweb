import { useMemo, useState } from 'react';
import {
  BookOpenIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CommandLineIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import { Container } from '@/components/layout/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { ContentCard } from '@/components/ui/ContentCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchBar } from '@/components/ui/SearchBar';
import { getSoftwareEditorial } from '@/content/content-registry';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useLocale } from '@/hooks/useLocale';
import { importedSoftware, softwareSlug } from '@/lib/imported-content';
import documentation from '@/data/documentation.json';
import downloads from '@/data/downloads.json';
import type { Documentation } from '@/types/content';
import type { LocalizedText } from '@/types/localization';

type DocEntry = Documentation & {
  body?: LocalizedText;
  content?: LocalizedText;
};

export default function DocumentationPage() {
  const { locale, localize, t } = useLocale();
  const tr = (key: string, en: string, th: string) =>
    t ? t(key, locale === 'th' ? th : en) : locale === 'th' ? th : en;

  const title = tr('documentation.title', 'Documentation', 'เอกสารประกอบ');
  const description = tr(
    'documentation.description',
    'Guides, installation instructions, and reference material for PS ChemLab resources.',
    'คู่มือการใช้งาน ขั้นตอนการติดตั้ง และเอกสารอ้างอิงสำหรับทรัพยากรของ PS ChemLab',
  );
  useDocumentTitle(title, description);

  const [query, setQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const filteredDocs = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    const entries = documentation as DocEntry[];
    if (!term) return entries;
    return entries.filter((item) => {
      const haystack = [
        localize(item.title),
        localize(item.summary),
        item.type,
        ...(item.tags ?? []),
        ...item.softwareIds,
        ...item.courseIds,
      ]
        .join(' ')
        .toLocaleLowerCase();
      return haystack.includes(term);
    });
  }, [localize, query]);

  const toggleGuide = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const showingText = tr(
    'documentation.showingCount',
    'Showing {shown} of {total} guides',
    'แสดง {shown} จาก {total} คู่มือ',
  )
    .replace('{shown}', String(filteredDocs.length))
    .replace('{total}', String(documentation.length));

  const formatTypeLabel = (type: string) => {
    if (type === 'software-manual') {
      return tr('documentation.softwareManualType', 'Software Manual', 'คู่มือซอฟต์แวร์');
    }
    if (type === 'course-guide') {
      return tr('documentation.courseGuideType', 'Course Guide', 'คู่มือรายวิชา');
    }
    return type;
  };

  return (
    <>
      <PageHeader
        description={description}
        eyebrow={tr('documentation.eyebrow', 'Guides', 'คู่มือ')}
        title={title}
      />
      <Section>
        <Container>
          {documentation.length > 0 && (
            <>
              <SearchBar
                aria-label={tr('documentation.searchLabel', 'Search documentation', 'ค้นหาเอกสาร')}
                className="max-w-xl"
                onChange={(event) => setQuery(event.target.value)}
                placeholder={tr(
                  'documentation.searchPlaceholder',
                  'Search guides, tools, or topics...',
                  'ค้นหาคู่มือ ซอฟต์แวร์ หรือหัวข้อ...',
                )}
                value={query}
              />
              <p aria-live="polite" className="mt-4 text-sm text-muted">
                {showingText}
              </p>
            </>
          )}

          {filteredDocs.length ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredDocs.map((item) => {
                const isExpanded = Boolean(expandedIds[item.id]);
                const matchingSoftware = importedSoftware.filter((sw) =>
                  item.softwareIds.includes(softwareSlug(sw.name)),
                );
                const matchingDownloads = downloads.filter((dl) => item.downloadIds.includes(dl.id));
                const editorialDocs = item.softwareIds
                  .map((swId) => ({ swId, editorial: getSoftwareEditorial(swId) }))
                  .filter((entry) => entry.editorial.documentation);
                const customBody = item.body
                  ? localize(item.body)
                  : item.content
                    ? localize(item.content)
                    : '';
                const TypeIcon = item.type === 'course-guide' ? BookOpenIcon : CommandLineIcon;

                return (
                  <ContentCard className="relative flex h-full flex-col overflow-hidden" interactive key={item.id}>
                    <div
                      aria-hidden="true"
                      className={`absolute inset-x-0 top-0 h-1 ${
                        item.featured
                          ? 'bg-gradient-to-r from-brand to-accent'
                          : 'bg-line'
                      }`}
                    />
                    <div className="flex items-start justify-between gap-3 pt-1">
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                        <TypeIcon aria-hidden="true" className="size-5" />
                      </span>
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {item.featured && (
                          <Badge tone="accent">
                            {tr('documentation.featuredLabel', 'Featured', 'แนะนำ')}
                          </Badge>
                        )}
                        <Badge tone="neutral">{formatTypeLabel(item.type)}</Badge>
                      </div>
                    </div>

                    <h2 className="mt-5 text-lg font-semibold leading-snug">{localize(item.title)}</h2>
                    <p className="mt-2.5 flex-1 text-sm leading-6 text-muted">{localize(item.summary)}</p>

                    {item.tags?.length ? (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <Badge key={tag} tone="neutral">
                            #{tag}
                          </Badge>
                        ))}
                      </div>
                    ) : null}

                    <div className="mt-5 border-t border-line pt-4">
                      <button
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
                        onClick={() => toggleGuide(item.id)}
                        type="button"
                      >
                        <DocumentTextIcon aria-hidden="true" className="size-4" />
                        <span>
                          {isExpanded
                            ? tr('actions.showLess', 'Hide guide', 'ซ่อนคู่มือ')
                            : tr('actions.showMore', 'Read guide', 'อ่านคู่มือ')}
                        </span>
                        {isExpanded ? (
                          <ChevronUpIcon aria-hidden="true" className="size-4" />
                        ) : (
                          <ChevronDownIcon aria-hidden="true" className="size-4" />
                        )}
                      </button>

                      {isExpanded && (
                        <div className="mt-4 space-y-4 text-sm leading-6 text-muted">
                          {customBody && <p>{customBody}</p>}
                          {editorialDocs.map(({ swId, editorial }) => (
                            <div className="rounded-control border border-line bg-canvas p-3" key={swId}>
                              <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                                {editorial.version}
                              </p>
                              <p className="mt-1.5 text-sm leading-6 text-muted">{editorial.documentation}</p>
                            </div>
                          ))}
                          {matchingSoftware.length > 0 && (
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wider text-ink">
                                {tr('documentation.relatedSoftware', 'Related software', 'ซอฟต์แวร์ที่เกี่ยวข้อง')}
                              </p>
                              <ul className="mt-1.5 flex flex-wrap gap-2">
                                {matchingSoftware.map((sw) => (
                                  <li key={sw.name}>
                                    <Link
                                      className="inline-flex rounded-full border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-accent transition hover:border-accent"
                                      to={`/software/${softwareSlug(sw.name)}`}
                                    >
                                      {sw.name}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {item.courseIds.length > 0 && (
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wider text-ink">
                                {tr('software.relatedCourses', 'Related courses', 'รายวิชาที่เกี่ยวข้อง')}
                              </p>
                              <ul className="mt-1.5 flex flex-wrap gap-2">
                                {item.courseIds.map((courseCode) => (
                                  <li key={courseCode}>
                                    <Link
                                      className="inline-flex rounded-full border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-accent transition hover:border-accent"
                                      to={`/courses/${courseCode}`}
                                    >
                                      {tr('common.course', 'Course', 'รายวิชา')} {courseCode}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {matchingDownloads.length > 0 && (
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wider text-ink">
                                {tr('documentation.relatedDownloads', 'Related downloads', 'ดาวน์โหลดที่เกี่ยวข้อง')}
                              </p>
                              <ul className="mt-1.5 space-y-1">
                                {matchingDownloads.map((dl) => (
                                  <li key={dl.id}>
                                    <a
                                      className="text-accent hover:underline"
                                      href={dl.file.path}
                                      rel="noreferrer"
                                      target="_blank"
                                    >
                                      {localize(dl.title)} ↗
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </ContentCard>
                );
              })}
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState
                description={tr(
                  'documentation.emptyDescription',
                  'Try adjusting your search query or check back soon.',
                  'ลองปรับคำค้นหาหรือตรวจสอบอีกครั้งในภายหลัง',
                )}
                title={tr('documentation.emptyTitle', 'No documentation found', 'ไม่พบเอกสาร')}
              />
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
