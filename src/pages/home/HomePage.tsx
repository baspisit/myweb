import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  AcademicCapIcon,
  ArrowRightIcon,
  ArrowTopRightOnSquareIcon,
  BeakerIcon,
  CommandLineIcon,
  CpuChipIcon,
  DocumentTextIcon,
  PlayCircleIcon,
} from '@heroicons/react/24/outline';
import { CourseCard } from '@/components/content/CourseCard';
import { PublicationCard } from '@/components/content/PublicationCard';
import { SoftwareCard } from '@/components/content/SoftwareCard';
import { Container } from '@/components/layout/Container';
import { EmptyState } from '@/components/ui/EmptyState';
import { FeatureCard } from '@/components/ui/FeatureCard';
import { OptionalImage } from '@/components/ui/OptionalImage';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SecondaryButton } from '@/components/ui/SecondaryButton';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatisticsCard } from '@/components/ui/StatisticsCard';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useLocale } from '@/hooks/useLocale';
import {
  importedCourses,
  importedLectures,
  importedSoftware,
} from '@/lib/imported-content';
import people from '@/data/people.json';
import publications from '@/data/publications/publications.json';
import research from '@/data/research.json';
import site from '@/data/site.json';
import type { Publication } from '@/types/content';

const ORCID_URL = 'https://orcid.org/0000-0002-8029-332X';
const SCHOLAR_URL =
  'https://scholar.google.com/citations?view_op=search_authors&mauthors=Pornthep+Sompornpisut';

function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    if (visible || !ref.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      className={`transition-all duration-500 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

const statDividerClass = (index: number): string => {
  if (index === 0) return '';
  if (index === 1) return 'border-t border-line sm:border-l sm:border-t-0';
  if (index === 2) return 'border-t border-line lg:border-l lg:border-t-0';
  return 'border-t border-line sm:border-l lg:border-t-0';
};

export default function HomePage() {
  const { locale, localize, t } = useLocale();
  const tr = (key: string, en: string, th: string) =>
    t ? t(key, locale === 'th' ? th : en) : locale === 'th' ? th : en;

  useDocumentTitle('', localize(site.description));

  const person = people[0];
  const orcidUrl = person?.links?.orcid ?? ORCID_URL;
  const personName = person
    ? locale === 'th' && person.nameLocal
      ? person.nameLocal
      : person.name
    : '';
  const personTitle = person?.titles[0] ? localize(person.titles[0]) : '';
  const featuredResearch = research.filter((item) => item.featured).slice(0, 3);
  const latestPublications = [...(publications as Publication[])]
    .sort((a, b) => b.year - a.year)
    .slice(0, 3);
  const featuredSoftware = importedSoftware.slice(0, 3);
  const researchAreaCount = new Set(research.flatMap((item) => item.researchAreas)).size;

  const features = [
    {
      label: tr('home.stats.videoLectures', 'Video lectures', 'วิดีโอบรรยาย'),
      value: importedLectures.length,
      icon: PlayCircleIcon,
      to: '/videos',
    },
    {
      label: tr('home.stats.courseCollections', 'Course collections', 'รายวิชา'),
      value: importedCourses.length,
      icon: AcademicCapIcon,
      to: '/courses',
    },
    {
      label: tr('home.stats.softwareTools', 'Software tools', 'เครื่องมือซอฟต์แวร์'),
      value: importedSoftware.length,
      icon: CommandLineIcon,
      to: '/software',
    },
    {
      label: tr('home.stats.researchAreas', 'Research areas', 'สาขาวิจัย'),
      value: researchAreaCount,
      icon: BeakerIcon,
      to: '/research',
    },
  ];

  const snapshotLinks = [
    {
      to: '/courses',
      icon: AcademicCapIcon,
      title: tr('navigation.courses', 'Courses', 'รายวิชา'),
      subtitle: tr('home.snapshot.coursesHint', 'Structured video series', 'วิดีโอบรรยายแบ่งตามบท'),
      metric: `${importedCourses.length}`,
    },
    {
      to: '/software',
      icon: CommandLineIcon,
      title: tr('navigation.software', 'Software', 'ซอฟต์แวร์'),
      subtitle: tr('home.snapshot.softwareHint', 'Research & learning apps', 'เครื่องมือวิจัยและการเรียนรู้'),
      metric: `${importedSoftware.length}`,
    },
    {
      to: '/publications',
      icon: DocumentTextIcon,
      title: tr('navigation.publications', 'Publications', 'ผลงานตีพิมพ์'),
      subtitle: tr('home.snapshot.publicationsHint', 'Scholarly papers', 'บทความวิจัยวิชาการ'),
      metric: `${(publications as Publication[]).length}`,
    },
    {
      to: '/lab-pcs',
      icon: CpuChipIcon,
      title: tr('navigation.labPcs', 'Lab PCs', 'เครื่องในแล็บ'),
      subtitle: tr('home.snapshot.labPcsHint', 'Live GPU/CPU monitor', 'ตรวจสอบสถานะ GPU/CPU สด'),
      metric: 'Live',
    },
  ];

  return (
    <>
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#12345b] via-[#12345b] to-[#0d2744] text-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 dark:text-slate-100">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgb(var(--color-accent)/0.38),transparent_34%),radial-gradient(circle_at_15%_85%,rgb(255_255_255/0.12),transparent_32%)]" />
        <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgb(255_255_255)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255)_1px,transparent_1px)] [background-size:48px_48px]" />
        <Container>
          <div className="relative grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:py-28">
            <div>
              <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-2 text-xs font-medium leading-5 text-white backdrop-blur-sm sm:px-4 sm:text-sm">
                <BeakerIcon aria-hidden="true" className="size-4 shrink-0" />
                <span>
                  {tr(
                    'home.badge',
                    'Computational chemistry · Education · Research',
                    'เคมีคอมพิวเตอร์ · การศึกษา · การวิจัย',
                  )}
                </span>
              </div>
              <h1 className="mt-7 text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
                {tr(
                  'home.heroTitle',
                  'Chemistry knowledge, made accessible.',
                  'องค์ความรู้ทางเคมีที่เข้าถึงได้ง่าย',
                )}
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-white/85 dark:text-slate-200 sm:text-xl">
                {localize(site.description)}
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <PrimaryButton
                  className="!bg-white !text-[#12345b] hover:!bg-slate-100 dark:!bg-teal-400 dark:!text-slate-950 dark:hover:!bg-teal-300"
                  to="/courses"
                >
                  {tr('home.exploreCourses', 'Explore courses', 'สำรวจรายวิชา')}{' '}
                  <ArrowRightIcon aria-hidden="true" className="size-4" />
                </PrimaryButton>
                <SecondaryButton
                  className="!border-white/30 !bg-white/10 !text-white backdrop-blur-sm hover:!border-white/60 hover:!bg-white/20 hover:!text-white dark:!border-white/25 dark:!bg-white/10 dark:!text-slate-100 dark:hover:!border-white/50 dark:hover:!bg-white/20 dark:hover:!text-white"
                  to="/research"
                >
                  {tr('home.viewResearch', 'View research', 'ดูงานวิจัย')}
                </SecondaryButton>
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur-md sm:p-6">
              <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-300">
                    {tr('home.snapshot.eyebrow', 'Portal overview', 'ภาพรวมพอร์ทัล')}
                  </p>
                  <h2 className="mt-1 text-xl font-semibold text-white">
                    {tr('home.snapshot.title', 'PS ChemLab Snapshot', 'ภาพรวม PS ChemLab')}
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-white/75">
                    {tr(
                      'home.snapshot.subtitle',
                      'Open lectures, computational tools, peer-reviewed research, and live lab status.',
                      'วิดีโอบรรยายเปิด ซอฟต์แวร์คำนวณ ผลงานวิจัย และสถานะคลัสเตอร์ในแล็บแบบเรียลไทม์',
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {snapshotLinks.map(({ icon: Icon, metric, subtitle, title, to }) => (
                  <Link
                    className="group flex items-center gap-3 rounded-xl border border-white/15 bg-slate-950/25 p-3.5 transition hover:border-teal-300/60 hover:bg-slate-950/40"
                    key={to}
                    to={to}
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-teal-400/20 text-teal-200 transition group-hover:bg-teal-400/30">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-white">{title}</span>
                        <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-teal-200">
                          {metric}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-white/70">{subtitle}</p>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-4 text-xs text-white/80">
                <span className="truncate font-medium text-white/90">
                  {personName ? `${personTitle ? `${personTitle} ` : ''}${personName}` : 'PS ChemLab'}
                </span>
                <div className="flex items-center gap-3">
                  <a
                    className="inline-flex items-center gap-1 font-semibold text-teal-200 hover:text-white hover:underline"
                    href={orcidUrl}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {tr('home.snapshot.orcidLabel', 'ORCID', 'ORCID')}
                    <ArrowTopRightOnSquareIcon aria-hidden="true" className="size-3.5" />
                  </a>
                  <a
                    className="inline-flex items-center gap-1 font-semibold text-teal-200 hover:text-white hover:underline"
                    href={SCHOLAR_URL}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {tr('home.snapshot.scholarLabel', 'Google Scholar', 'Google Scholar')}
                    <ArrowTopRightOnSquareIcon aria-hidden="true" className="size-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="relative z-10 -mt-10 pb-16 sm:-mt-12 sm:pb-24">
        <Container>
          <Reveal className="grid overflow-hidden rounded-2xl border border-line bg-surface shadow-xl shadow-slate-950/5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon, label, to, value }, index) => (
              <div className={statDividerClass(index)} key={label}>
                <StatisticsCard icon={icon} label={label} to={to} value={value} />
              </div>
            ))}
          </Reveal>
        </Container>
      </section>

      <section className="bg-canvas pb-20 sm:pb-28">
        <Container>
          <Reveal>
            <SectionHeader
              action={
                <SecondaryButton to="/courses">
                  {tr('home.browseAllCourses', 'Browse all courses', 'ดูรายวิชาทั้งหมด')}{' '}
                  <ArrowRightIcon aria-hidden="true" className="size-4" />
                </SecondaryButton>
              }
              description={tr(
                'home.coursesDescription',
                'Structured lecture collections spanning physical and computational chemistry topics.',
                'ชุดวิดีโอบรรยายที่จัดหมวดหมู่ตามบทและหัวข้อในสาขาเคมีเชิงฟิสิกส์และเคมีคอมพิวเตอร์',
              )}
              eyebrow={tr('home.coursesEyebrow', 'Learn', 'เรียนรู้')}
              title={tr('home.coursesTitle', 'Featured courses', 'รายวิชาแนะนำ')}
            />
            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              {importedCourses.map((course) => (
                <CourseCard course={course} headingLevel="h3" key={course.courseCode} />
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="border-y border-line bg-surface py-20 sm:py-28">
        <Container>
          <Reveal>
            <SectionHeader
              action={
                <SecondaryButton to="/software">
                  {tr('home.viewAllSoftware', 'View all software', 'ดูซอฟต์แวร์ทั้งหมด')}{' '}
                  <ArrowRightIcon aria-hidden="true" className="size-4" />
                </SecondaryButton>
              }
              description={tr(
                'home.softwareDescription',
                'Educational and research applications developed to support chemistry learning and molecular exploration.',
                'แอปพลิเคชันเพื่อการศึกษาและการวิจัยที่พัฒนาขึ้นเพื่อสนับสนุนการเรียนรู้เคมีและการสำรวจโมเลกุล',
              )}
              eyebrow={tr('home.softwareEyebrow', 'Tools', 'เครื่องมือ')}
              title={tr('home.softwareTitle', 'Featured software', 'ซอฟต์แวร์แนะนำ')}
            />
            <div className="mt-10 grid gap-5 lg:grid-cols-3">
              {featuredSoftware.map((software) => (
                <SoftwareCard headingLevel="h3" key={software.name} software={software} />
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="bg-canvas py-20 sm:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <Reveal>
              <SectionHeader
                description={tr(
                  'home.researchDescription',
                  'Exploring molecular systems through computational chemistry and modeling.',
                  'การศึกษาระบบโมเลกุลด้วยวิธีทางเคมีคอมพิวเตอร์และการจำลองระดับโมเลกุล',
                )}
                eyebrow={tr('home.researchEyebrow', 'Discover', 'ค้นคว้า')}
                title={tr('home.researchTitle', 'Research highlights', 'ไฮไลต์งานวิจัย')}
              />
              <div className="mt-9 space-y-4">
                {featuredResearch.map((project) => (
                  <FeatureCard
                    description={localize(project.summary)}
                    icon={BeakerIcon}
                    key={project.id}
                    title={localize(project.title)}
                    to="/research"
                  />
                ))}
              </div>
              <div className="mt-7">
                <SecondaryButton to="/research">
                  {tr('home.exploreResearch', 'Explore research', 'สำรวจงานวิจัย')}{' '}
                  <ArrowRightIcon aria-hidden="true" className="size-4" />
                </SecondaryButton>
              </div>
            </Reveal>

            <Reveal>
              <SectionHeader
                description={tr(
                  'home.publicationsDescription',
                  'Recent scholarly work and contributions from PS ChemLab.',
                  'ผลงานวิชาการและบทความวิจัยล่าสุดจาก PS ChemLab',
                )}
                eyebrow={tr('home.publicationsEyebrow', 'Read', 'อ่าน')}
                title={tr('home.publicationsTitle', 'Latest publications', 'ผลงานตีพิมพ์ล่าสุด')}
              />
              <div className="mt-9 grid gap-4">
                {latestPublications.length ? (
                  latestPublications.map((publication) => (
                    <PublicationCard headingLevel="h3" key={publication.id} publication={publication} />
                  ))
                ) : (
                  <EmptyState
                    description={tr(
                      'home.emptyPublicationsDescription',
                      'Verified publication records will appear here after bibliographic approval.',
                      'รายการผลงานตีพิมพ์ที่ตรวจสอบแล้วจะแสดงที่นี่หลังการอนุมัติ',
                    )}
                    title={tr(
                      'home.emptyPublicationsTitle',
                      'Publications under editorial review',
                      'อยู่ระหว่างการตรวจสอบข้อมูลบรรณานุกรม',
                    )}
                  />
                )}
              </div>
              <div className="mt-7">
                <SecondaryButton to="/publications">
                  {tr('home.viewPublications', 'View publications', 'ดูผลงานตีพิมพ์ทั้งหมด')}{' '}
                  <ArrowRightIcon aria-hidden="true" className="size-4" />
                </SecondaryButton>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="overflow-hidden bg-slate-950 py-20 text-white sm:py-28 dark:bg-slate-900">
        <Container>
          <Reveal className="grid items-center gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
            <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-[2rem] border border-white/15 bg-gradient-to-br from-[#12345b] via-[#0f2c4d] to-[#0f766e] shadow-2xl">
              <OptionalImage
                alt={personName || 'Pornthep Sompornpisut'}
                className="size-full object-cover"
                fallback={
                  <div className="relative flex size-full flex-col items-center justify-center p-8 text-center">
                    <div aria-hidden="true" className="absolute inset-4 rounded-[1.5rem] border border-white/15" />
                    <div className="relative grid size-24 place-items-center rounded-full border-2 border-teal-300/60 bg-white/10 text-3xl font-bold tracking-wider text-white shadow-inner">
                      PS
                    </div>
                    <p className="relative mt-5 text-base font-semibold text-white">
                      {personName || 'Pornthep Sompornpisut'}
                    </p>
                    <p className="relative mt-1 text-xs leading-5 text-teal-200/90">
                      {tr(
                        'about.affiliation',
                        'Computational Chemistry · Biophysics · Education',
                        'เคมีคอมพิวเตอร์ · ชีวฟิสิกส์ · การศึกษา',
                      )}
                    </p>
                    <div className="relative mt-5 flex flex-wrap justify-center gap-2">
                      <a
                        className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium text-white transition hover:bg-white/20"
                        href={orcidUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        ORCID <ArrowTopRightOnSquareIcon aria-hidden="true" className="size-3" />
                      </a>
                      <a
                        className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium text-white transition hover:bg-white/20"
                        href={SCHOLAR_URL}
                        rel="noreferrer"
                        target="_blank"
                      >
                        Scholar <ArrowTopRightOnSquareIcon aria-hidden="true" className="size-3" />
                      </a>
                    </div>
                  </div>
                }
                loading="lazy"
                src="/images/portraits/pornthep-sompornpisut.webp"
              />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-300">
                {tr('home.aboutEyebrow', 'About PS ChemLab', 'เกี่ยวกับ PS ChemLab')}
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                {tr(
                  'home.aboutTitle',
                  'An independent academic resource for chemistry.',
                  'แหล่งทรัพยากรทางวิชาการอิสระด้านเคมี',
                )}
              </h2>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">{localize(site.description)}</p>
              {person && (
                <p className="mt-6 text-sm text-slate-400">
                  {tr('home.curatedBy', 'Curated by', 'ดูแลและจัดทำโดย')}{' '}
                  <span className="font-medium text-white">{personName}</span> · {personTitle}
                </p>
              )}
              <Link
                className="mt-8 inline-flex items-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-50"
                to="/about"
              >
                {tr('actions.learnMore', 'Learn more', 'ดูเพิ่มเติม')}{' '}
                <ArrowRightIcon aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
