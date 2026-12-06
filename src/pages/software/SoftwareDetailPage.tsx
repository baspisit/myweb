import {
  ArrowDownTrayIcon,
  ArrowTopRightOnSquareIcon,
  CheckCircleIcon,
  CommandLineIcon,
  ComputerDesktopIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';
import { useParams } from 'react-router-dom';
import { CourseCard } from '@/components/content/CourseCard';
import { PublicationCard } from '@/components/content/PublicationCard';
import { Container } from '@/components/layout/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ContentCard } from '@/components/ui/ContentCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { OptionalImage } from '@/components/ui/OptionalImage';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SecondaryButton } from '@/components/ui/SecondaryButton';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { getSoftwareEditorial, researchRelations } from '@/content/content-registry';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useLocale } from '@/hooks/useLocale';
import { importedCourses, softwareBySlug } from '@/lib/imported-content';
import publications from '@/data/publications/publications.json';
import research from '@/data/research.json';
import type { Publication, ResearchProject } from '@/types/content';

export default function SoftwareDetailPage() {
  const { slug } = useParams();
  const { locale, localize, t } = useLocale();
  const tr = (key: string, en: string, th: string) =>
    t ? t(key, locale === 'th' ? th : en) : locale === 'th' ? th : en;

  const software = softwareBySlug(slug);
  const notFoundTitle = tr('software.notFoundTitle', 'Software not found', 'ไม่พบซอฟต์แวร์');
  const notFoundDescription = tr(
    'software.notFoundDescription',
    'The requested software is not available in the current catalog.',
    'ไม่พบซอฟต์แวร์ที่ต้องการในรายการปัจจุบัน',
  );
  const description = software
    ? (software.description ?? `${software.name} is a PS ChemLab application for chemistry education and research.`)
    : notFoundDescription;

  useDocumentTitle(software?.name ?? notFoundTitle, description, software ? undefined : { noindex: true });

  if (!software) {
    return (
      <>
        <PageHeader description={notFoundDescription} title={notFoundTitle} />
        <Section>
          <Container>
            <SecondaryButton to="/software">
              {tr('actions.backToSoftware', 'Back to software', 'กลับไปยังซอฟต์แวร์')}
            </SecondaryButton>
          </Container>
        </Section>
      </>
    );
  }

  const softwareKey = slug ?? '';
  const platform = software.platform || tr('common.notSpecified', 'Not specified', 'ไม่ได้ระบุ');
  const editorial = getSoftwareEditorial(softwareKey);
  const isLocalDownload = software.download.startsWith('/');

  const matchingRelations = Object.entries(researchRelations).filter(([, rel]) =>
    rel.softwareSlugs.includes(softwareKey),
  );
  const relatedResearchIds = new Set(matchingRelations.map(([id]) => id));
  const relatedCourseCodes = new Set(matchingRelations.flatMap(([, rel]) => rel.courseCodes));

  const relatedResearch = (research as ResearchProject[]).filter(
    (project) => relatedResearchIds.has(project.slug) || relatedResearchIds.has(project.id),
  );
  const relatedCourses = importedCourses.filter((course) => relatedCourseCodes.has(course.courseCode));
  const relatedPublicationIds = new Set<string>(
    relatedResearch.flatMap((project) => project.publicationIds ?? []),
  );
  const relatedPublications = (publications as Publication[]).filter(
    (pub) =>
      pub.relatedSoftware?.includes(softwareKey) ||
      pub.relatedResearch?.some((id) => relatedResearchIds.has(id)) ||
      relatedPublicationIds.has(pub.id),
  );

  const iconFallback = (
    <CommandLineIcon aria-hidden="true" className="size-12 sm:size-16 lg:size-20" />
  );

  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-surface py-8 sm:py-12">
        <div aria-hidden="true" className="absolute right-0 top-0 size-80 rounded-full bg-accent/5 blur-3xl" />
        <Container>
          <Breadcrumbs
            items={[
              { label: tr('navigation.home', 'Home', 'หน้าแรก'), path: '/' },
              { label: tr('navigation.software', 'Software', 'ซอฟต์แวร์'), path: '/software' },
              { label: software.name },
            ]}
          />
          <div className="relative mt-8 grid items-center gap-8 md:grid-cols-[1fr_auto] lg:mt-10">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <Badge>{platform}</Badge>
                <Badge tone="neutral">{editorial.version}</Badge>
              </div>
              <h1 className="mt-5 text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">{software.name}</h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">{description}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                {isLocalDownload ? (
                  <PrimaryButton download href={software.download}>
                    {tr('actions.download', 'Download', 'ดาวน์โหลด')}{' '}
                    <ArrowDownTrayIcon aria-hidden="true" className="size-5" />
                  </PrimaryButton>
                ) : (
                  <PrimaryButton href={software.download} rel="noreferrer" target="_blank">
                    {tr('actions.download', 'Download', 'ดาวน์โหลด')}{' '}
                    <ArrowTopRightOnSquareIcon aria-hidden="true" className="size-5" />
                  </PrimaryButton>
                )}
                <SecondaryButton to="/documentation">
                  {tr('software.docsTitle', 'Documentation', 'เอกสารประกอบ')}{' '}
                  <DocumentTextIcon aria-hidden="true" className="size-5" />
                </SecondaryButton>
              </div>
            </div>
            <div className="grid size-28 place-items-center overflow-hidden rounded-[1.5rem] border border-line bg-gradient-to-br from-brand/10 to-accent/10 text-brand shadow-card sm:size-36 lg:size-48 lg:rounded-[2rem]">
              {software.icon ? (
                <OptionalImage
                  alt={`${software.name} icon`}
                  className="size-full object-cover"
                  fallback={iconFallback}
                  loading="lazy"
                  src={software.icon}
                />
              ) : (
                iconFallback
              )}
            </div>
          </div>
        </Container>
      </section>

      <Section>
        <Container>
          <SectionHeader
            description={tr(
              'software.previewDescription',
              'Authentic screenshots supplied from the application.',
              'ภาพหน้าจอจริงจากแอปพลิเคชัน',
            )}
            eyebrow={tr('software.previewEyebrow', 'Preview', 'ตัวอย่างหน้าจอ')}
            title={tr('software.previewTitle', 'Screenshot gallery', 'แกลเลอรีภาพหน้าจอ')}
          />
          {software.screenshots.length ? (
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {software.screenshots.map((screenshot, index) => (
                <a
                  className="group overflow-hidden rounded-card border border-line bg-surface shadow-card"
                  href={screenshot}
                  key={screenshot}
                  rel="noreferrer"
                  target="_blank"
                >
                  <OptionalImage
                    alt={`${software.name} screenshot ${index + 1}`}
                    className="aspect-[4/3] size-full object-contain transition duration-300 group-hover:scale-[1.02]"
                    fallback={
                      <div className="grid aspect-[4/3] place-items-center text-sm text-muted">
                        {tr('software.screenshotUnavailable', 'Screenshot unavailable', 'ไม่สามารถโหลดภาพหน้าจอได้')}
                      </div>
                    }
                    loading="lazy"
                    src={screenshot}
                  />
                </a>
              ))}
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState
                description={tr(
                  'software.noScreenshotsDescription',
                  'This gallery will remain empty until a complete set of authentic application screenshots is available.',
                  'ส่วนนี้จะแสดงเมื่อมีการเพิ่มภาพหน้าจอจริงของแอปพลิเคชันครบถ้วนแล้ว',
                )}
                title={tr('software.noScreenshotsTitle', 'No screenshots available', 'ยังไม่มีภาพหน้าจอ')}
              />
            </div>
          )}
        </Container>
      </Section>

      <section className="border-y border-line bg-surface py-16 sm:py-20">
        <Container>
          <div className="grid gap-6 lg:grid-cols-3">
            <ContentCard>
              <h2 className="text-xl font-semibold">{tr('software.overviewTitle', 'Overview', 'ภาพรวม')}</h2>
              <p className="mt-4 leading-7 text-muted">{editorial.overview}</p>
            </ContentCard>
            <ContentCard>
              <h2 className="text-xl font-semibold">
                {tr('software.osTitle', 'Supported operating systems', 'ระบบปฏิบัติการที่รองรับ')}
              </h2>
              <div className="mt-5 flex items-center gap-3">
                <ComputerDesktopIcon aria-hidden="true" className="size-6 text-accent" />
                <span>{platform}</span>
              </div>
              <p className="mt-4 text-sm leading-6 text-muted">
                {tr(
                  'software.osNote',
                  'Additional compatibility information has not yet been specified.',
                  'ยังไม่ได้ระบุข้อมูลความเข้ากันได้เพิ่มเติม',
                )}
              </p>
            </ContentCard>
            <ContentCard>
              <h2 className="text-xl font-semibold">
                {tr('software.versionTitle', 'Version information', 'ข้อมูลเวอร์ชัน')}
              </h2>
              <p className="mt-4 text-xl font-semibold tracking-tight">{editorial.version}</p>
              <p className="mt-3 text-sm leading-6 text-muted">
                {tr(
                  'software.versionNote',
                  'Release notes and version history will be published with verified release metadata.',
                  'บันทึกการเปลี่ยนแปลงและประวัติเวอร์ชันจะเผยแพร่พร้อมข้อมูลรุ่นที่ตรวจสอบแล้ว',
                )}
              </p>
            </ContentCard>
          </div>
          <ContentCard className="mt-6">
            <h2 className="text-xl font-semibold">{tr('software.featuresTitle', 'Features', 'ความสามารถหลัก')}</h2>
            <ul className="mt-5 grid gap-4 md:grid-cols-3">
              {editorial.features.map((feature) => (
                <li className="flex gap-3 text-sm leading-6" key={feature}>
                  <CheckCircleIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </ContentCard>
        </Container>
      </section>

      <Section>
        <Container>
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <SectionHeader
                description={tr(
                  'software.docsDescription',
                  'Installation guides, usage notes, and technical documentation.',
                  'คู่มือการติดตั้ง หมายเหตุการใช้งาน และเอกสารทางเทคนิค',
                )}
                eyebrow={tr('software.docsEyebrow', 'Learn', 'เรียนรู้การใช้งาน')}
                title={tr('software.docsTitle', 'Documentation', 'เอกสารประกอบ')}
              />
              <ContentCard className="mt-8">
                <DocumentTextIcon aria-hidden="true" className="size-8 text-accent" />
                <h3 className="mt-4 font-semibold">
                  {tr('software.docsCardTitle', 'Installation and software documentation', 'คู่มือการติดตั้งและเอกสารซอฟต์แวร์')}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">{editorial.documentation}</p>
                {software.packages?.length ? (
                  <div className="mt-6 flex flex-wrap gap-3">
                    {software.packages.map((item) => {
                      const isLocalPkg = item.url.startsWith('/');
                      return isLocalPkg ? (
                        <SecondaryButton download href={item.url} key={item.url}>
                          {item.label}
                        </SecondaryButton>
                      ) : (
                        <SecondaryButton href={item.url} key={item.url} rel="noreferrer" target="_blank">
                          {item.label}
                        </SecondaryButton>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-6">
                    <SecondaryButton to="/documentation">
                      {tr('software.browseDocs', 'Browse documentation', 'ดูเอกสารทั้งหมด')}
                    </SecondaryButton>
                  </div>
                )}
              </ContentCard>
            </div>
            <div>
              <SectionHeader
                description={tr(
                  'software.faqDescription',
                  'Common questions about installation and use.',
                  'คำถามทั่วไปเกี่ยวกับการติดตั้งและการใช้งาน',
                )}
                eyebrow={tr('software.faqEyebrow', 'Support', 'คำถามที่พบบ่อย')}
                title={tr('software.faqTitle', 'Frequently asked questions', 'คำถามที่พบบ่อย')}
              />
              <div className="mt-8 overflow-hidden rounded-card border border-line bg-surface shadow-card">
                {editorial.faqs.map(({ question, answer }) => (
                  <details className="group border-b border-line p-5 last:border-0" key={question}>
                    <summary className="cursor-pointer font-medium marker:text-accent">{question}</summary>
                    <p className="mt-3 text-sm leading-6 text-muted">{answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </Section>

      <section className="border-t border-line bg-surface py-16 sm:py-20">
        <Container>
          <SectionHeader
            description={tr(
              'software.relatedDescription',
              'Courses, research, and publications connected to this application.',
              'รายวิชา งานวิจัย และผลงานตีพิมพ์ที่เชื่อมโยงกับซอฟต์แวร์นี้',
            )}
            eyebrow={tr('software.relatedEyebrow', 'Academic connections', 'ความเชื่อมโยงทางวิชาการ')}
            title={tr('software.relatedTitle', 'Related resources', 'ทรัพยากรที่เกี่ยวข้อง')}
          />

          <h3 className="mt-10 text-xl font-semibold">
            {tr('software.relatedCourses', 'Related courses', 'รายวิชาที่เกี่ยวข้อง')}
          </h3>
          {relatedCourses.length ? (
            <div className="mt-5 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {relatedCourses.map((course) => (
                <CourseCard course={course} headingLevel="h4" key={course.courseCode} />
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted">
              {tr(
                'software.noRelatedCourses',
                'No directly linked courses are listed for this application yet.',
                'ยังไม่มีรายวิชาที่เชื่อมโยงโดยตรงกับซอฟต์แวร์นี้',
              )}
            </p>
          )}

          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            <div>
              <h3 className="text-xl font-semibold">
                {tr('software.relatedResearch', 'Related research', 'งานวิจัยที่เกี่ยวข้อง')}
              </h3>
              {relatedResearch.length ? (
                <div className="mt-5 grid gap-5">
                  {relatedResearch.map((project) => (
                    <ContentCard key={project.id}>
                      <Badge>{project.currentStatus}</Badge>
                      <h4 className="mt-4 text-lg font-semibold">{localize(project.title)}</h4>
                      <p className="mt-2 text-sm leading-6 text-muted">{localize(project.summary)}</p>
                    </ContentCard>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted">
                  {tr(
                    'software.noRelatedResearch',
                    'No directly linked research projects are listed for this application yet.',
                    'ยังไม่มีโครงการวิจัยที่เชื่อมโยงโดยตรงกับซอฟต์แวร์นี้',
                  )}
                </p>
              )}
            </div>
            <div>
              <h3 className="text-xl font-semibold">
                {tr('software.relatedPublications', 'Related publications', 'ผลงานตีพิมพ์ที่เกี่ยวข้อง')}
              </h3>
              <div className="mt-5 grid gap-5">
                {relatedPublications.length ? (
                  relatedPublications.map((publication) => (
                    <PublicationCard headingLevel="h4" key={publication.id} publication={publication} />
                  ))
                ) : (
                  <EmptyState
                    description={tr(
                      'software.noRelatedPublicationsDescription',
                      'Publications associated with this software will appear here once linked.',
                      'ผลงานตีพิมพ์ที่เกี่ยวข้องกับซอฟต์แวร์นี้จะแสดงเมื่อมีการเชื่อมโยงข้อมูลแล้ว',
                    )}
                    title={tr(
                      'software.noRelatedPublicationsTitle',
                      'No linked publications yet',
                      'ยังไม่มีผลงานตีพิมพ์ที่เชื่อมโยง',
                    )}
                  />
                )}
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
