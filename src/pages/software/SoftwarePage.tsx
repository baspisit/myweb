import { BeakerIcon, CommandLineIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import { SoftwareCard } from '@/components/content/SoftwareCard';
import { Container } from '@/components/layout/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatisticsCard } from '@/components/ui/StatisticsCard';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useLocale } from '@/hooks/useLocale';
import { importedSoftware } from '@/lib/imported-content';

export default function SoftwarePage() {
  const { locale, t } = useLocale();
  const tr = (key: string, en: string, th: string) =>
    t ? t(key, locale === 'th' ? th : en) : locale === 'th' ? th : en;

  const title = tr('software.title', 'Software', 'ซอฟต์แวร์');
  const description = tr(
    'software.description',
    'Educational and research applications for chemistry learning and molecular exploration.',
    'แอปพลิเคชันเพื่อการศึกษาและการวิจัยสำหรับการเรียนรู้เคมีและการสำรวจโมเลกุล',
  );
  useDocumentTitle(title, description);

  const researchSoftware = importedSoftware.filter(
    (item) => Boolean(item.packages?.length) || item.download.startsWith('/software/research/'),
  );
  const educationalSoftware = importedSoftware.filter(
    (item) => !item.packages?.length && !item.download.startsWith('/software/research/'),
  );

  return (
    <>
      <PageHeader
        description={description}
        eyebrow={tr('software.eyebrow', 'Academic tools', 'เครื่องมือวิชาการ')}
        title={title}
      />
      <Section>
        <Container>
          <div className="grid max-w-2xl overflow-hidden rounded-card border border-line bg-surface shadow-card sm:grid-cols-2">
            <StatisticsCard
              icon={CommandLineIcon}
              label={tr('software.availableTools', 'Available tools', 'ซอฟต์แวร์ทั้งหมด')}
              value={importedSoftware.length}
            />
            <div className="border-t border-line sm:border-l sm:border-t-0">
              <StatisticsCard
                icon={BeakerIcon}
                label={tr('software.researchGroupTitle', 'Research Software', 'ซอฟต์แวร์เพื่อการวิจัย')}
                value={researchSoftware.length}
              />
            </div>
          </div>

          {researchSoftware.length > 0 && (
            <div className="mt-12 rounded-2xl border border-accent/25 bg-surface p-6 shadow-card sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <SectionHeader
                  description={tr(
                    'software.researchGroupDescription',
                    'Linux simulation-preparation suites distributed with portable archives, Debian packages, and verified SHA-256 checksums.',
                    'ชุดเครื่องมือเตรียมระบบจำลองระดับโมเลกุลบน Linux พร้อมไฟล์พกพา แพ็กเกจ Debian และค่าตรวจสอบ SHA-256',
                  )}
                  eyebrow={tr('software.researchGroupEyebrow', 'Molecular simulation pipelines', 'ชุดเครื่องมือเตรียมการจำลองระดับโมเลกุล')}
                  title={tr('software.researchGroupTitle', 'Research Software', 'ซอฟต์แวร์เพื่อการวิจัย')}
                />
                <Badge tone="accent">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheckIcon aria-hidden="true" className="size-3.5" />
                    {tr('software.checksumsIncluded', 'Installers + SHA-256', 'มีตัวติดตั้งและ SHA-256')}
                  </span>
                </Badge>
              </div>
              <div className="mt-8 grid gap-6 md:grid-cols-2">
                {researchSoftware.map((software) => (
                  <SoftwareCard headingLevel="h3" key={software.name} software={software} />
                ))}
              </div>
            </div>
          )}

          {educationalSoftware.length > 0 && (
            <div className="mt-14">
              <SectionHeader
                description={tr(
                  'software.educationalGroupDescription',
                  'Desktop and mobile applications supporting molecular visualization, crystal geometry, and physical chemistry concepts.',
                  'แอปพลิเคชันสำหรับเดสก์ท็อปและมือถือเพื่อสนับสนุนการมองเห็นโครงสร้างโมเลกุล ผลึก และแนวคิดเคมีเชิงฟิสิกส์',
                )}
                eyebrow={tr('software.educationalGroupEyebrow', 'Interactive chemistry learning', 'การเรียนรู้เคมีเชิงโต้ตอบ')}
                title={tr('software.educationalGroupTitle', 'Educational & Exploration Tools', 'ซอฟต์แวร์เพื่อการศึกษาและสำรวจโมเลกุล')}
              />
              <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {educationalSoftware.map((software) => (
                  <SoftwareCard headingLevel="h3" key={software.name} software={software} />
                ))}
              </div>
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
