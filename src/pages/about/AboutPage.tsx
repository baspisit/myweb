import {
  AcademicCapIcon,
  ArrowTopRightOnSquareIcon,
  BeakerIcon,
  CommandLineIcon,
  EnvelopeIcon,
  LightBulbIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { Container } from '@/components/layout/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { ContentCard } from '@/components/ui/ContentCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { FeatureCard } from '@/components/ui/FeatureCard';
import { OptionalImage } from '@/components/ui/OptionalImage';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatisticsCard } from '@/components/ui/StatisticsCard';
import { collaborators, professorBiography } from '@/content/content-registry';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useLocale } from '@/hooks/useLocale';
import { importedCourses, importedLectures, importedSoftware } from '@/lib/imported-content';
import people from '@/data/people.json';
import research from '@/data/research.json';
import site from '@/data/site.json';

const ORCID_URL = 'https://orcid.org/0000-0002-8029-332X';
const SCHOLAR_URL =
  'https://scholar.google.com/citations?view_op=search_authors&mauthors=Pornthep+Sompornpisut';

export default function AboutPage() {
  const { locale, localize, t } = useLocale();
  const tr = (key: string, en: string, th: string) =>
    t ? t(key, locale === 'th' ? th : en) : locale === 'th' ? th : en;

  const person = people[0];
  const orcidUrl = person?.links?.orcid ?? ORCID_URL;
  const personName = person
    ? locale === 'th' && person.nameLocal
      ? person.nameLocal
      : person.name
    : 'Pornthep Sompornpisut';
  const personTitle = person?.titles[0]
    ? localize(person.titles[0])
    : tr('about.professorPrefix', 'Professor', 'ศาสตราจารย์');
  const researchAreas = [...new Set(research.flatMap((project) => project.researchAreas))];
  const description = localize(site.description);

  const rawEmail = (person?.contact?.email ?? site.contact?.email ?? '').trim();
  const approvedContact = rawEmail && !rawEmail.endsWith('@example.com') ? rawEmail : undefined;

  useDocumentTitle(tr('navigation.about', 'About', 'เกี่ยวกับ'), description);

  return (
    <>
      <PageHeader
        description={description}
        eyebrow={tr('about.eyebrow', 'About the portal', 'เกี่ยวกับพอร์ทัล')}
        title={tr('about.title', 'PS ChemLab', 'PS ChemLab')}
      />

      <Section>
        <Container>
          <div className="grid gap-6 lg:grid-cols-3">
            <FeatureCard
              description={localize(site.tagline)}
              icon={BeakerIcon}
              title={tr('about.missionTitle', 'Mission', 'พันธกิจ')}
            />
            <FeatureCard
              description={tr(
                'about.philosophyDescription',
                'Make chemistry concepts approachable through structured lectures, practical digital tools, and open academic resources.',
                'ทำให้แนวคิดทางเคมีเข้าใจง่ายผ่านวิดีโอบรรยายที่เป็นระบบ เครื่องมือดิจิทัลที่ใช้งานได้จริง และทรัพยากรวิชาการแบบเปิด',
              )}
              icon={LightBulbIcon}
              title={tr('about.philosophyTitle', 'Educational philosophy', 'ปรัชญาการศึกษา')}
            />
            <FeatureCard
              description={tr(
                'about.ecosystemDescription',
                '{count} applications support chemistry education, visualization, and research workflows.',
                '{count} แอปพลิเคชันที่สนับสนุนการเรียนรู้เคมี การแสดงผลภาพโมเลกุล และงานวิจัย',
              ).replace('{count}', String(importedSoftware.length))}
              icon={CommandLineIcon}
              title={tr('about.ecosystemTitle', 'Software ecosystem', 'ระบบนิเวศซอฟต์แวร์')}
            />
          </div>
        </Container>
      </Section>

      <section className="border-y border-line bg-surface py-16 sm:py-20">
        <Container>
          <SectionHeader
            description={tr(
              'about.researchDescription',
              'Scientific themes represented by the current PS ChemLab research portfolio.',
              'หัวข้อทางวิทยาศาสตร์ในพอร์ตโฟลิโองานวิจัยของ PS ChemLab',
            )}
            eyebrow={tr('about.researchEyebrow', 'Research', 'งานวิจัย')}
            title={tr('about.researchTitle', 'Research areas', 'สาขาวิจัย')}
          />
          <div className="mt-8 flex flex-wrap gap-3">
            {researchAreas.map((area) => (
              <Badge key={area}>{area}</Badge>
            ))}
          </div>
          <div className="mt-10 grid overflow-hidden rounded-card border border-line bg-canvas shadow-card sm:grid-cols-3">
            <StatisticsCard
              icon={AcademicCapIcon}
              label={tr('courses.courseCollections', 'Course collections', 'รายวิชา')}
              value={importedCourses.length}
            />
            <div className="border-t border-line sm:border-l sm:border-t-0">
              <StatisticsCard
                icon={BeakerIcon}
                label={tr('courses.videoLectures', 'Video lectures', 'วิดีโอบรรยาย')}
                value={importedLectures.length}
              />
            </div>
            <div className="border-t border-line sm:border-l sm:border-t-0">
              <StatisticsCard
                icon={CommandLineIcon}
                label={tr('home.stats.softwareTools', 'Software tools', 'เครื่องมือซอฟต์แวร์')}
                value={importedSoftware.length}
              />
            </div>
          </div>
        </Container>
      </section>

      <Section>
        <Container>
          <div className="grid items-stretch gap-8 lg:grid-cols-[0.72fr_1.28fr]">
            <ContentCard className="min-h-80 overflow-hidden" padding="none">
              <OptionalImage
                alt={personName}
                className="size-full min-h-80 object-cover"
                fallback={
                  <div className="relative flex size-full min-h-80 flex-col items-center justify-center bg-gradient-to-br from-[#12345b] via-[#0f2c4d] to-[#0f766e] p-8 text-center text-white">
                    <div aria-hidden="true" className="absolute inset-4 rounded-xl border border-white/15" />
                    <div className="relative grid size-24 place-items-center rounded-full border-2 border-teal-300/60 bg-white/10 text-3xl font-bold tracking-wider text-white shadow-inner">
                      PS
                    </div>
                    <p className="relative mt-5 text-lg font-semibold text-white">
                      {personTitle} {personName}
                    </p>
                    <p className="relative mt-1.5 text-xs leading-5 text-teal-200">
                      {tr(
                        'about.affiliation',
                        'Computational Chemistry · Biophysics · Education',
                        'เคมีคอมพิวเตอร์ · ชีวฟิสิกส์ · การศึกษา',
                      )}
                    </p>
                    <div className="relative mt-6 flex flex-wrap justify-center gap-2">
                      <a
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
                        href={orcidUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        {tr('about.orcidProfile', 'ORCID', 'ORCID')}
                        <ArrowTopRightOnSquareIcon aria-hidden="true" className="size-3.5" />
                      </a>
                      <a
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
                        href={SCHOLAR_URL}
                        rel="noreferrer"
                        target="_blank"
                      >
                        {tr('about.scholarProfile', 'Google Scholar', 'Google Scholar')}
                        <ArrowTopRightOnSquareIcon aria-hidden="true" className="size-3.5" />
                      </a>
                    </div>
                  </div>
                }
                loading="lazy"
                src="/images/portraits/pornthep-sompornpisut.webp"
              />
            </ContentCard>
            <ContentCard className="flex flex-col justify-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                {tr('about.biographyEyebrow', 'Biography', 'ประวัติ')}
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight">
                {personTitle} {personName}
              </h2>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {person && <Badge>{localize(person.titles[0])}</Badge>}
                <Badge tone="neutral">
                  {tr(
                    'about.affiliation',
                    'Computational Chemistry · Biophysics · Education',
                    'เคมีคอมพิวเตอร์ · ชีวฟิสิกส์ · การศึกษา',
                  )}
                </Badge>
              </div>
              <p className="mt-6 leading-8 text-muted">
                {person?.biography ? localize(person.biography) : professorBiography}
              </p>
              {person?.expertise.length ? (
                <div className="mt-6 flex flex-wrap gap-2">
                  {person.expertise.map((expertise, index) => (
                    <Badge key={index} tone="neutral">
                      {localize(expertise)}
                    </Badge>
                  ))}
                </div>
              ) : null}
              <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-line pt-5 text-sm">
                <span className="font-medium text-muted">
                  {tr('about.academicProfiles', 'Academic profiles', 'โปรไฟล์ทางวิชาการ')}:
                </span>
                <a
                  className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
                  href={orcidUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  {tr('about.orcidProfile', 'ORCID', 'ORCID')} ({person?.orcid ?? '0000-0002-8029-332X'})
                  <ArrowTopRightOnSquareIcon aria-hidden="true" className="size-3.5" />
                </a>
                <a
                  className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
                  href={SCHOLAR_URL}
                  rel="noreferrer"
                  target="_blank"
                >
                  {tr('about.scholarProfile', 'Google Scholar', 'Google Scholar')}
                  <ArrowTopRightOnSquareIcon aria-hidden="true" className="size-3.5" />
                </a>
              </div>
            </ContentCard>
          </div>
        </Container>
      </Section>

      <section className="border-y border-line bg-surface py-16 sm:py-20">
        <Container>
          <SectionHeader
            description={tr(
              'about.collaboratorsDescription',
              'Academic and research collaborators associated with PS ChemLab.',
              'นักวิจัยและเครือข่ายความร่วมมือทางวิชาการที่เกี่ยวข้องกับ PS ChemLab',
            )}
            eyebrow={tr('about.collaboratorsEyebrow', 'Community', 'เครือข่าย')}
            title={tr('about.collaboratorsTitle', 'Collaborators', 'ผู้ร่วมวิจัย')}
          />
          <div className="mt-8">
            {collaborators.length ? (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {collaborators.map((collaborator) => (
                  <ContentCard key={`${collaborator.name}-${collaborator.affiliation}`}>
                    <h3 className="font-semibold">{collaborator.name}</h3>
                    <p className="mt-2 text-sm text-muted">{collaborator.affiliation}</p>
                    <p className="mt-4 text-sm leading-6">{collaborator.role}</p>
                  </ContentCard>
                ))}
              </div>
            ) : (
              <EmptyState
                description={tr(
                  'about.collaboratorsEmptyDescription',
                  'Profiles will be published when names, affiliations, and roles have been verified.',
                  'รายชื่อ สังกัด และบทบาทจะเผยแพร่หลังการตรวจสอบข้อมูล',
                )}
                title={tr(
                  'about.collaboratorsEmptyTitle',
                  'Collaborator information pending approval',
                  'ข้อมูลผู้ร่วมวิจัยอยู่ระหว่างการยืนยัน',
                )}
              />
            )}
          </div>
        </Container>
      </section>

      <Section>
        <Container>
          <SectionHeader
            description={tr(
              'about.contactDescription',
              'Contact PS ChemLab about educational resources, research, or software.',
              'ติดต่อ PS ChemLab เกี่ยวกับสื่อการสอน งานวิจัย หรือซอฟต์แวร์',
            )}
            eyebrow={tr('about.contactEyebrow', 'Get in touch', 'ติดต่อ')}
            title={tr('about.contactTitle', 'Contact', 'ข้อมูลการติดต่อ')}
          />
          <ContentCard className="mt-8 max-w-2xl">
            <div className="flex gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
                <EnvelopeIcon aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold">{tr('about.emailLabel', 'Email', 'อีเมล')}</h3>
                {approvedContact ? (
                  <a className="mt-1 inline-block text-sm text-accent hover:underline" href={`mailto:${approvedContact}`}>
                    {approvedContact}
                  </a>
                ) : (
                  <p className="mt-1 text-sm text-muted">
                    {tr(
                      'about.contactPending',
                      'Public contact details pending approval',
                      'ข้อมูลการติดต่อสาธารณะอยู่ระหว่างการยืนยัน',
                    )}
                  </p>
                )}
              </div>
            </div>
            <div className="mt-6 flex gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                <UserGroupIcon aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold">
                  {tr('about.enquiriesTitle', 'Academic enquiries', 'การติดต่อทางวิชาการ')}
                </h3>
                <p className="mt-1 text-sm leading-6 text-muted">
                  {tr(
                    'about.enquiriesDescription',
                    'Please include the relevant course, software title, or research topic in your message.',
                    'กรุณาระบุชื่อรายวิชา ซอฟต์แวร์ หรือหัวข้องานวิจัยที่เกี่ยวข้องในข้อความของคุณ',
                  )}
                </p>
              </div>
            </div>
          </ContentCard>
        </Container>
      </Section>
    </>
  );
}
