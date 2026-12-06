import { useMemo, useState } from 'react';
import {
  ArrowTopRightOnSquareIcon,
  ChartBarIcon,
  DocumentTextIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';
import { PublicationCard } from '@/components/content/PublicationCard';
import { Container } from '@/components/layout/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { Section } from '@/components/layout/Section';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchBar } from '@/components/ui/SearchBar';
import { SecondaryButton } from '@/components/ui/SecondaryButton';
import { StatisticsCard } from '@/components/ui/StatisticsCard';
import { Tabs } from '@/components/ui/Tabs';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useLocale } from '@/hooks/useLocale';
import publications from '@/data/publications/publications.json';
import type { Publication } from '@/types/content';

const googleScholarUrl =
  'https://scholar.google.com/citations?view_op=search_authors&mauthors=Pornthep+Sompornpisut';

type PubTab = 'all' | 'featured' | 'recent';
type PubSort = 'newest' | 'most-cited';

export default function PublicationsPage() {
  const { locale, t } = useLocale();
  const tr = (key: string, en: string, th: string) =>
    t ? t(key, locale === 'th' ? th : en) : locale === 'th' ? th : en;

  const title = tr('publications.title', 'Research Highlights', 'ผลงานตีพิมพ์คัดสรร');
  const description = tr(
    'publications.description',
    'Peer-reviewed scholarly contributions from PS ChemLab across membrane proteins, ion channels, and molecular simulations.',
    'ผลงานวิชาการจาก PS ChemLab ด้านโปรตีนเยื่อหุ้มเซลล์ ช่องไอออน และการจำลองระดับโมเลกุล',
  );
  useDocumentTitle(title, description);

  const [activeTab, setActiveTab] = useState<PubTab>('all');
  const [query, setQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState('all');
  const [sortBy, setSortBy] = useState<PubSort>('newest');

  const allPublications = useMemo(() => publications as Publication[], []);

  const totalCitations = useMemo(
    () => allPublications.reduce((sum, item) => sum + (item.citationCount ?? 0), 0),
    [allPublications],
  );

  const featuredCount = useMemo(
    () => allPublications.filter((item) => item.featured).length,
    [allPublications],
  );

  const years = useMemo(
    () => [...new Set(allPublications.map((item) => item.year))].sort((a, b) => b - a),
    [allPublications],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    const matched = allPublications.filter((pub) => {
      if (activeTab === 'featured' && !pub.featured) return false;
      if (activeTab === 'recent' && !pub.recent) return false;
      if (selectedYear !== 'all' && String(pub.year) !== selectedYear) return false;
      if (!term) return true;
      const haystack = [
        pub.title,
        pub.journal ?? '',
        pub.doi ?? '',
        String(pub.year),
        ...pub.authors.map((a) => a.name),
      ]
        .join(' ')
        .toLocaleLowerCase();
      return haystack.includes(term);
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'most-cited') {
        const diff = (b.citationCount ?? -1) - (a.citationCount ?? -1);
        if (diff !== 0) return diff;
      }
      return b.year - a.year;
    });
  }, [activeTab, allPublications, query, selectedYear, sortBy]);

  const tabItems: Array<{ id: PubTab; label: string }> = [
    { id: 'all', label: tr('publications.tabs.all', 'All', 'ทั้งหมด') },
    { id: 'featured', label: tr('publications.tabs.featured', 'Featured', 'ผลงานเด่น') },
    { id: 'recent', label: tr('publications.tabs.recent', 'Recent', 'ผลงานล่าสุด') },
  ];

  const activeTabLabel =
    tabItems.find((item) => item.id === activeTab)?.label ?? tabItems[0].label;

  const handleTabChange = (label: string) => {
    const found = tabItems.find((item) => item.label === label);
    if (found) setActiveTab(found.id);
  };

  const showingText = tr(
    'publications.showingCount',
    'Showing {shown} of {total} publications',
    'แสดง {shown} จาก {total} รายการ',
  )
    .replace('{shown}', String(filtered.length))
    .replace('{total}', String(allPublications.length));

  const hasFilters = Boolean(query || selectedYear !== 'all' || activeTab !== 'all');

  return (
    <>
      <PageHeader
        description={description}
        eyebrow={tr('publications.eyebrow', 'Scholarly work', 'ผลงานวิชาการ')}
        title={title}
      />
      <Section>
        <Container>
          <div className="grid overflow-hidden rounded-card border border-line bg-surface shadow-card sm:grid-cols-3">
            <StatisticsCard
              icon={DocumentTextIcon}
              label={tr('publications.totalCount', 'Total Publications', 'ผลงานตีพิมพ์ทั้งหมด')}
              value={allPublications.length}
            />
            <div className="border-t border-line sm:border-l sm:border-t-0">
              <StatisticsCard
                icon={ChartBarIcon}
                label={tr('publications.totalCitations', 'Total Citations', 'การอ้างอิงทั้งหมด')}
                value={totalCitations}
              />
            </div>
            <div className="border-t border-line sm:border-l sm:border-t-0">
              <StatisticsCard
                icon={SparklesIcon}
                label={tr('publications.featuredPapers', 'Featured Papers', 'ผลงานคัดสรรเด่น')}
                value={featuredCount}
              />
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <Tabs
              active={activeTabLabel}
              ariaLabel={tr('publications.tabs.ariaLabel', 'Publication collections', 'หมวดหมู่ผลงานตีพิมพ์')}
              items={tabItems.map((item) => item.label)}
              onChange={handleTabChange}
            />

            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_9.5rem_11.5rem] lg:min-w-[34rem]">
              <SearchBar
                aria-label={tr('publications.searchLabel', 'Search publications', 'ค้นหาผลงานตีพิมพ์')}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={tr(
                  'publications.searchPlaceholder',
                  'Search by title, author, journal, DOI, or year',
                  'ค้นหาจากชื่อเรื่อง ผู้เขียน วารสาร DOI หรือปี',
                )}
                value={query}
              />
              <select
                aria-label={tr('publications.yearLabel', 'Filter by year', 'กรองตามปี')}
                className="h-11 rounded-control border border-line bg-surface px-3 py-2 text-sm text-ink shadow-sm transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                onChange={(event) => setSelectedYear(event.target.value)}
                value={selectedYear}
              >
                <option value="all">{tr('publications.allYears', 'All years', 'ทุกปี')}</option>
                {years.map((year) => (
                  <option key={year} value={String(year)}>
                    {year}
                  </option>
                ))}
              </select>
              <select
                aria-label={tr('publications.sort.label', 'Sort publications', 'เรียงลำดับผลงาน')}
                className="h-11 rounded-control border border-line bg-surface px-3 py-2 text-sm text-ink shadow-sm transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                onChange={(event) => setSortBy(event.target.value as PubSort)}
                value={sortBy}
              >
                <option value="newest">{tr('publications.sort.newest', 'Newest first', 'ล่าสุดก่อน')}</option>
                <option value="most-cited">
                  {tr('publications.sort.mostCited', 'Most cited', 'อ้างอิงสูงสุด')}
                </option>
              </select>
            </div>
          </div>

          <p aria-live="polite" className="mt-4 text-sm text-muted">
            {showingText}
          </p>

          {filtered.length ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((publication) => (
                <PublicationCard headingLevel="h2" key={publication.id} publication={publication} />
              ))}
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState
                action={
                  hasFilters && (
                    <SecondaryButton
                      onClick={() => {
                        setActiveTab('all');
                        setQuery('');
                        setSelectedYear('all');
                      }}
                    >
                      {tr('actions.clearFilters', 'Clear filters', 'ล้างตัวกรอง')}
                    </SecondaryButton>
                  )
                }
                description={tr(
                  'publications.emptyDescription',
                  'Try adjusting your search query, year, or collection tab.',
                  'ลองปรับคำค้นหา ปี หรือแท็บหมวดหมู่',
                )}
                title={tr('publications.emptyTitle', 'No publications found', 'ไม่พบผลงานตีพิมพ์')}
              />
            </div>
          )}

          <div className="mt-12">
            <SecondaryButton href={googleScholarUrl} rel="noreferrer" target="_blank">
              {tr(
                'publications.viewCompleteList',
                'View Complete Publication List on Google Scholar',
                'ดูรายการผลงานตีพิมพ์ทั้งหมดบน Google Scholar',
              )}{' '}
              <ArrowTopRightOnSquareIcon aria-hidden="true" className="size-4" />
            </SecondaryButton>
          </div>
        </Container>
      </Section>
    </>
  );
}
