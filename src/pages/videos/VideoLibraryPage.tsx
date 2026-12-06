import { useMemo, useState } from 'react';
import { PlayCircleIcon } from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import { Container } from '@/components/layout/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { ContentCard } from '@/components/ui/ContentCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { OptionalImage } from '@/components/ui/OptionalImage';
import { Pagination } from '@/components/ui/Pagination';
import { SearchBar } from '@/components/ui/SearchBar';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useLocale } from '@/hooks/useLocale';
import { importedLectures } from '@/lib/imported-content';
import { youtubeThumbnailUrl } from '@/lib/youtube';

const PAGE_SIZE = 24;

export default function VideoLibraryPage() {
  const { locale, t } = useLocale();
  const tr = (key: string, en: string, th: string) =>
    t ? t(key, locale === 'th' ? th : en) : locale === 'th' ? th : en;

  const [query, setQuery] = useState('');
  const [courseCode, setCourseCode] = useState('all');
  const [page, setPage] = useState(1);

  const courseCodes = useMemo(
    () => [...new Set(importedLectures.map((lecture) => lecture.courseCode))],
    [],
  );

  const pageTitle = tr('videos.title', 'Video Library', 'คลังวิดีโอ');
  const pageDescription = tr(
    'videos.description',
    '{lectures} lectures across {courses} chemistry courses.',
    '{lectures} วิดีโอบรรยาย จาก {courses} รายวิชาเคมี',
  )
    .replace('{lectures}', String(importedLectures.length))
    .replace('{courses}', String(courseCodes.length));

  useDocumentTitle(pageTitle, pageDescription);

  const lectures = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return importedLectures.filter((lecture) => {
      const matchesCourse = courseCode === 'all' || lecture.courseCode === courseCode;
      const matchesQuery =
        !term || `${lecture.chapter} ${lecture.topic}`.toLocaleLowerCase().includes(term);
      return matchesCourse && matchesQuery;
    });
  }, [courseCode, query]);

  const totalPages = Math.max(1, Math.ceil(lectures.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedLectures = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return lectures.slice(start, start + PAGE_SIZE);
  }, [currentPage, lectures]);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const handleCourseChange = (value: string) => {
    setCourseCode(value);
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const foundText = tr('videos.foundCount', '{count} videos found', 'พบ {count} วิดีโอ').replace(
    '{count}',
    String(lectures.length),
  );
  const coursePrefix = tr('common.course', 'Course', 'รายวิชา');
  const lecturePrefix = tr('common.lecture', 'Lecture', 'บทเรียน');

  return (
    <>
      <PageHeader
        description={pageDescription}
        eyebrow={tr('videos.eyebrow', 'Watch and learn', 'รับชมและเรียนรู้')}
        title={pageTitle}
      />
      <Section>
        <Container>
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
            <SearchBar
              aria-label={tr('videos.searchLabel', 'Search videos', 'ค้นหาวิดีโอ')}
              onChange={(event) => handleQueryChange(event.target.value)}
              placeholder={tr('videos.searchPlaceholder', 'Search chapters or topics', 'ค้นหาชื่อบทหรือหัวข้อ')}
              value={query}
            />
            <select
              aria-label={tr('videos.courseFilterLabel', 'Filter by course', 'กรองตามรายวิชา')}
              className="h-11 rounded-control border border-line bg-surface px-3 py-2 text-sm text-ink shadow-sm transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              onChange={(event) => handleCourseChange(event.target.value)}
              value={courseCode}
            >
              <option value="all">{tr('videos.allCourses', 'All courses', 'ทุกรายวิชา')}</option>
              {courseCodes.map((code) => (
                <option key={code} value={code}>
                  {coursePrefix} {code}
                </option>
              ))}
            </select>
          </div>
          <p aria-live="polite" className="mt-4 text-sm text-muted">
            {foundText}
          </p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {pagedLectures.map((lecture) => {
              const thumbnailFallback = (
                <div className="grid aspect-video w-full place-items-center rounded-lg bg-canvas text-muted">
                  <PlayCircleIcon aria-hidden="true" className="size-12" />
                </div>
              );
              const watchAria = tr(
                'videos.watchVideoAria',
                'Watch {title} on YouTube',
                'รับชม {title} บน YouTube',
              ).replace('{title}', lecture.topic);
              const thumbnailAlt = tr(
                'videos.thumbnailAlt',
                'Thumbnail for {title}',
                'ภาพตัวอย่างสำหรับ {title}',
              ).replace('{title}', lecture.topic);

              return (
                <ContentCard
                  className="overflow-hidden"
                  interactive
                  key={`${lecture.courseCode}-${lecture.number}`}
                  padding="sm"
                >
                  {lecture.youtubeId ? (
                    <a
                      aria-label={watchAria}
                      className="block overflow-hidden rounded-lg"
                      href={lecture.youtube}
                      rel="noreferrer"
                      target="_blank"
                    >
                      <OptionalImage
                        alt={thumbnailAlt}
                        className="aspect-video w-full rounded-lg bg-canvas object-cover"
                        fallback={thumbnailFallback}
                        loading="lazy"
                        src={youtubeThumbnailUrl(lecture.youtubeId)}
                      />
                    </a>
                  ) : (
                    thumbnailFallback
                  )}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Badge>{lecture.courseCode}</Badge>
                    <span className="text-xs text-muted">
                      {lecturePrefix} {lecture.number}
                    </span>
                  </div>
                  <h2 className="mt-3 font-semibold leading-snug">{lecture.topic}</h2>
                  <p className="mt-2 text-sm text-muted">
                    {lecture.chapter || tr('common.uncategorized', 'Uncategorized', 'ไม่มีหมวดหมู่')}
                  </p>
                  <div className="mt-4 flex gap-4 text-sm font-medium">
                    {lecture.youtubeId && lecture.youtube ? (
                      <a
                        className="text-accent hover:underline"
                        href={lecture.youtube}
                        rel="noreferrer"
                        target="_blank"
                      >
                        {tr('actions.watch', 'Watch', 'รับชม')} ↗
                      </a>
                    ) : (
                      <span className="text-muted">
                        {tr('videos.videoLinkUnavailable', 'Video link unavailable', 'ไม่มีลิงก์วิดีโอ')}
                      </span>
                    )}
                    <Link className="text-accent hover:underline" to={`/courses/${lecture.courseCode}`}>
                      {coursePrefix}
                    </Link>
                  </div>
                </ContentCard>
              );
            })}
          </div>

          {lectures.length === 0 ? (
            <div className="mt-8">
              <EmptyState
                description={tr('videos.emptyDescription', 'Try another search or course.', 'ลองเปลี่ยนคำค้นหาหรือรายวิชา')}
                title={tr('videos.emptyTitle', 'No videos found', 'ไม่พบวิดีโอ')}
              />
            </div>
          ) : (
            totalPages > 1 && (
              <div className="mt-10 flex justify-center">
                <Pagination
                  onPageChange={handlePageChange}
                  page={currentPage}
                  totalPages={totalPages}
                />
              </div>
            )
          )}
        </Container>
      </Section>
    </>
  );
}
