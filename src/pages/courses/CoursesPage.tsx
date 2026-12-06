import { AcademicCapIcon, PlayCircleIcon } from '@heroicons/react/24/outline';
import { CourseCard } from '@/components/content/CourseCard';
import { Container } from '@/components/layout/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { Section } from '@/components/layout/Section';
import { StatisticsCard } from '@/components/ui/StatisticsCard';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useLocale } from '@/hooks/useLocale';
import { importedCourses } from '@/lib/imported-content';

export default function CoursesPage() {
  const { locale, t } = useLocale();
  const tr = (key: string, en: string, th: string) =>
    t ? t(key, locale === 'th' ? th : en) : locale === 'th' ? th : en;

  const title = tr('courses.title', 'Courses', 'รายวิชา');
  const description = tr(
    'courses.description',
    'Explore structured chemistry courses organized by chapter and topic.',
    'สำรวจรายวิชาเคมีที่จัดโครงสร้างตามบทเรียนและหัวข้อ',
  );
  useDocumentTitle(title, description);

  const totalLectures = importedCourses.reduce((total, course) => total + course.lectureCount, 0);

  return (
    <>
      <PageHeader
        description={description}
        eyebrow={tr('courses.eyebrow', 'Learning library', 'คลังการเรียนรู้')}
        title={title}
      />
      <Section>
        <Container>
          <div className="grid overflow-hidden rounded-card border border-line bg-surface shadow-card sm:grid-cols-2">
            <StatisticsCard
              icon={AcademicCapIcon}
              label={tr('courses.courseCollections', 'Course collections', 'รายวิชา')}
              value={importedCourses.length}
            />
            <div className="border-t border-line sm:border-l sm:border-t-0">
              <StatisticsCard
                icon={PlayCircleIcon}
                label={tr('courses.videoLectures', 'Video lectures', 'วิดีโอบรรยาย')}
                value={totalLectures}
              />
            </div>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {importedCourses.map((course) => (
              <CourseCard course={course} headingLevel="h2" key={course.courseCode} />
            ))}
          </div>
        </Container>
      </Section>
    </>
  );
}
