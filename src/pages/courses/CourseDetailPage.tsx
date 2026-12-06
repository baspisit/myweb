import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Container } from '@/components/layout/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ContentCard } from '@/components/ui/ContentCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchBar } from '@/components/ui/SearchBar';
import { SecondaryButton } from '@/components/ui/SecondaryButton';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useLocale } from '@/hooks/useLocale';
import { courseDisplayTitle, importedCourses, youtubeIdFromUrl } from '@/lib/imported-content';

export default function CourseDetailPage() {
  const { slug } = useParams();
  const { locale, t } = useLocale();
  const [query, setQuery] = useState('');

  const tr = (key: string, en: string, th: string) =>
    t ? t(key, locale === 'th' ? th : en) : locale === 'th' ? th : en;

  const course = importedCourses.find((item) => item.courseCode === slug);
  const notFoundTitle = tr('courses.notFoundTitle', 'Course not found', 'ไม่พบรายวิชา');
  const notFoundDescription = tr(
    'courses.notFoundDescription',
    'The requested course is not available.',
    'ไม่พบรายวิชาที่ต้องการในระบบ',
  );
  const pageTitle = course ? courseDisplayTitle(course) : notFoundTitle;
  const pageDescription = course
    ? `Browse ${course.lectureCount} chemistry video lectures in ${pageTitle}, organized by chapter and topic.`
    : notFoundDescription;

  useDocumentTitle(pageTitle, pageDescription, course ? undefined : { noindex: true });

  const lectures = useMemo(() => {
    if (!course) return [];
    const term = query.trim().toLocaleLowerCase();
    return term
      ? course.lectures.filter(({ chapter, topic }) => `${chapter} ${topic}`.toLocaleLowerCase().includes(term))
      : course.lectures;
  }, [course, query]);

  if (!course) {
    return (
      <>
        <PageHeader title={notFoundTitle} description={notFoundDescription} />
        <Section>
          <Container>
            <SecondaryButton to="/courses">
              {tr('actions.backToCourses', 'Back to courses', 'กลับไปยังรายวิชา')}
            </SecondaryButton>
          </Container>
        </Section>
      </>
    );
  }

  const courseDescription = tr(
    'courses.detailDescription',
    '{count} video lectures organized by chapter and topic.',
    '{count} วิดีโอบรรยาย จัดหมวดหมู่ตามบทและหัวข้อ',
  ).replace('{count}', String(course.lectureCount));

  const showingText = tr(
    'courses.showingLectures',
    'Showing {shown} of {total} lectures',
    'แสดง {shown} จาก {total} บทเรียน',
  )
    .replace('{shown}', String(lectures.length))
    .replace('{total}', String(course.lectureCount));

  return (
    <>
      <PageHeader
        description={courseDescription}
        eyebrow={tr('courses.detailEyebrow', 'Course collection', 'ชุดวิดีโอรายวิชา')}
        title={pageTitle}
      />
      <Section>
        <Container>
          <Breadcrumbs
            items={[
              { label: tr('navigation.home', 'Home', 'หน้าแรก'), path: '/' },
              { label: tr('navigation.courses', 'Courses', 'รายวิชา'), path: '/courses' },
              { label: pageTitle },
            ]}
          />
          <SearchBar
            aria-label={tr('courses.searchLabel', 'Search this course', 'ค้นหาในรายวิชานี้')}
            className="mt-6 max-w-xl"
            onChange={(event) => setQuery(event.target.value)}
            placeholder={tr('courses.searchPlaceholder', 'Search chapters or topics', 'ค้นหาชื่อบทหรือหัวข้อ')}
            value={query}
          />
          <p aria-live="polite" className="mt-4 text-sm text-muted">
            {showingText}
          </p>
          <ol className="mt-8 grid gap-3">
            {lectures.map((lecture, index) => {
              const videoId = youtubeIdFromUrl(lecture.youtube);
              const watchHref = videoId ? `https://www.youtube.com/watch?v=${videoId}` : '';
              return (
                <ContentCard as="li" className="flex gap-4" key={`${lecture.youtube}-${index}`} padding="sm">
                  <span className="w-8 shrink-0 pt-1 text-sm font-medium text-muted">{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <Badge>{lecture.chapter || tr('common.uncategorized', 'Uncategorized', 'ไม่มีหมวดหมู่')}</Badge>
                    <h2 className="mt-2 font-medium">{lecture.topic}</h2>
                    {watchHref ? (
                      <a
                        className="mt-3 inline-flex text-sm font-medium text-accent hover:underline"
                        href={watchHref}
                        rel="noreferrer"
                        target="_blank"
                      >
                        {tr('actions.watchOnYouTube', 'Watch on YouTube', 'รับชมบน YouTube')}{' '}
                        <span aria-hidden="true" className="ml-1">
                          ↗
                        </span>
                      </a>
                    ) : (
                      <span className="mt-3 inline-flex text-sm text-muted">
                        {tr('courses.videoUnavailable', 'Video link unavailable', 'ไม่มีลิงก์วิดีโอ')}
                      </span>
                    )}
                  </div>
                </ContentCard>
              );
            })}
          </ol>
          {lectures.length === 0 && (
            <div className="mt-8">
              <EmptyState
                description={tr('courses.noLecturesDescription', 'Try a different search term.', 'ลองค้นหาด้วยคำอื่น')}
                title={tr('courses.noLecturesTitle', 'No lectures found', 'ไม่พบบทเรียน')}
              />
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
