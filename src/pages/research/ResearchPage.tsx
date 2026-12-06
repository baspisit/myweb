import type { ComponentType, SVGProps } from 'react';
import {
  AcademicCapIcon,
  ArrowDownIcon,
  ArrowRightIcon,
  BeakerIcon,
  BoltIcon,
  CommandLineIcon,
  CpuChipIcon,
  CubeTransparentIcon,
  DocumentTextIcon,
  MagnifyingGlassIcon,
  PlayCircleIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import { Container } from '@/components/layout/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { Section } from '@/components/layout/Section';
import { ContentCard } from '@/components/ui/ContentCard';
import { SecondaryButton } from '@/components/ui/SecondaryButton';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { pageDescriptions } from '@/content/content-registry';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useLocale } from '@/hooks/useLocale';
import type { LocalizedText } from '@/types/localization';

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

interface ResearchArea {
  slug: string;
  title: LocalizedText;
  overview: LocalizedText;
  topics: LocalizedText[];
  icon: Icon;
}

const researchAreas: ResearchArea[] = [
  {
    slug: 'computational-structural-biology',
    title: { en: 'Computational Structural Biology', th: 'ชีววิทยาโครงสร้างเชิงคำนวณ' },
    overview: {
      en: 'Computational approaches for interpreting biomolecular structures, motions, and regulatory mechanisms.',
      th: 'แนวทางเชิงคำนวณสำหรับวิเคราะห์โครงสร้างชีวโมเลกุล พลวัต และกลไกการควบคุมการทำงาน',
    },
    topics: [
      { en: 'Protein structure and dynamics', th: 'โครงสร้างและพลวัตของโปรตีน' },
      { en: 'Cryo-EM structure interpretation', th: 'การตีความโครงสร้างจาก Cryo-EM' },
      { en: 'Allosteric regulation', th: 'การควบคุมแบบอัลโลสเทอริก' },
    ],
    icon: CubeTransparentIcon,
  },
  {
    slug: 'molecular-dynamics-simulations',
    title: { en: 'Molecular Dynamics Simulations', th: 'การจำลองพลวัตระดับโมเลกุล' },
    overview: {
      en: 'Simulation methods for studying molecular motion, energetics, and interactions at atomic resolution.',
      th: 'ระเบียบวิธีการจำลองเพื่อศึกษาการเคลื่อนที่ พลังงาน และอันตรกิริยาของโมเลกุลในระดับอะตอม',
    },
    topics: [
      { en: 'Classical molecular dynamics', th: 'พลวัตระดับโมเลกุลแบบดั้งเดิม' },
      { en: 'Enhanced sampling', th: 'การสุ่มตัวอย่างแบบเพิ่มประสิทธิภาพ' },
      { en: 'Free-energy calculations', th: 'การคำนวณพลังงานอิสระ' },
      { en: 'Ligand binding mechanisms', th: 'กลไกการจับตัวของลิแกนด์' },
    ],
    icon: BeakerIcon,
  },
  {
    slug: 'ion-channels-and-membrane-proteins',
    title: { en: 'Ion Channels and Membrane Proteins', th: 'ช่องไอออนและโปรตีนเยื่อหุ้มเซลล์' },
    overview: {
      en: 'Structure–function relationships and molecular mechanisms in channels and membrane transport proteins.',
      th: 'ความสัมพันธ์ระหว่างโครงสร้างและหน้าที่รวมถึงกลไกระดับโมเลกุลในช่องไอออนและโปรตีนขนส่งผ่านเยื่อหุ้มเซลล์',
    },
    topics: [
      { en: 'Ryanodine receptor (RyR1)', th: 'ตัวรับไรอาโนดีน (RyR1)' },
      { en: 'Voltage-gated calcium channels (Cav3.1)', th: 'ช่องแคลเซียมควบคุมด้วยศักย์ไฟฟ้า (Cav3.1)' },
      { en: 'Hv1 proton channel', th: 'ช่องโปรตอน Hv1' },
      { en: 'CorA magnesium transporter', th: 'โปรตีนขนส่งแมกนีเซียม CorA' },
    ],
    icon: BoltIcon,
  },
  {
    slug: 'ai-assisted-molecular-simulations',
    title: { en: 'AI-assisted Molecular Simulations', th: 'การจำลองโมเลกุลร่วมกับปัญญาประดิษฐ์' },
    overview: {
      en: 'Data-driven methods that extend molecular simulation analysis and computational discovery workflows.',
      th: 'วิธีการที่ขับเคลื่อนด้วยข้อมูลเพื่อขยายขีดความสามารถการวิเคราะห์ผลการจำลองโมเลกุลและการค้นคว้าเชิงคำนวณ',
    },
    topics: [
      { en: 'Deep learning for MD trajectories', th: 'การเรียนรู้เชิงลึกสำหรับเส้นทางพลวัตโมเลกุล' },
      { en: 'Conformational landscape analysis', th: 'การวิเคราะห์ภูมิทัศน์โครงรูปโมเลกุล' },
      { en: 'Markov state models', th: 'แบบจำลองสถานะมาร์คอฟ' },
      { en: 'AI-assisted drug discovery', th: 'การค้นพบยาด้วยปัญญาประดิษฐ์' },
    ],
    icon: CpuChipIcon,
  },
  {
    slug: 'drug-discovery-and-computational-biophysics',
    title: { en: 'Drug Discovery and Computational Biophysics', th: 'การค้นพบยาและชีวฟิสิกส์เชิงคำนวณ' },
    overview: {
      en: 'Physics-based computational strategies for investigating molecular recognition and therapeutic candidates.',
      th: 'กลยุทธ์เชิงคำนวณบนพื้นฐานฟิสิกส์สำหรับศึกษาการจำแนกโมเลกุลและสารออกฤทธิ์ทางยา',
    },
    topics: [
      { en: 'Structure-based drug design', th: 'การออกแบบยาจากโครงสร้างเป้าหมาย' },
      { en: 'Protein–ligand interactions', th: 'อันตรกิริยาระหว่างโปรตีนและลิแกนด์' },
      { en: 'Virtual screening', th: 'การคัดกรองเสมือน' },
      { en: 'Binding free energy', th: 'พลังงานอิสระของการจับตัว' },
    ],
    icon: MagnifyingGlassIcon,
  },
  {
    slug: 'educational-software-development',
    title: { en: 'Educational Software Development', th: 'การพัฒนาซอฟต์แวร์เพื่อการศึกษา' },
    overview: {
      en: 'Interactive computational tools that make chemistry concepts, structures, and molecular exploration accessible.',
      th: 'เครื่องมือเชิงโต้ตอบที่ช่วยให้แนวคิดทางเคมี โครงสร้างโมเลกุล และการสำรวจสามมิติเข้าถึงได้ง่ายขึ้น',
    },
    topics: [
      { en: 'ChemLearn', th: 'ChemLearn' },
      { en: 'Drug Molecule Explorer', th: 'Drug Molecule Explorer' },
      { en: 'Protein Structure Explorer', th: 'Protein Structure Explorer' },
      { en: 'Interactive chemistry learning', th: 'การเรียนรู้เคมีเชิงโต้ตอบ' },
    ],
    icon: AcademicCapIcon,
  },
];

const connections: Array<{
  label: LocalizedText;
  description: LocalizedText;
  icon: Icon;
  to?: string;
}> = [
  {
    label: { en: 'Research Areas', th: 'สาขาวิจัย' },
    description: { en: 'Scientific questions and methods', th: 'โจทย์ทางวิทยาศาสตร์และระเบียบวิธี' },
    icon: SparklesIcon,
  },
  {
    label: { en: 'Publications', th: 'ผลงานตีพิมพ์' },
    description: { en: 'Peer-reviewed scholarly outputs', th: 'ผลงานวิชาการที่ผ่านการประเมิน' },
    icon: DocumentTextIcon,
    to: '/publications',
  },
  {
    label: { en: 'Software', th: 'ซอฟต์แวร์' },
    description: { en: 'Computational and educational tools', th: 'เครื่องมือคำนวณและการเรียนรู้' },
    icon: CommandLineIcon,
    to: '/software',
  },
  {
    label: { en: 'Courses', th: 'รายวิชา' },
    description: { en: 'Structured chemistry learning', th: 'การเรียนรู้เคมีอย่างเป็นระบบ' },
    icon: AcademicCapIcon,
    to: '/courses',
  },
  {
    label: { en: 'Videos', th: 'วิดีโอ' },
    description: { en: 'Accessible lecture resources', th: 'แหล่งวิดีโอบรรยายที่เข้าถึงได้' },
    icon: PlayCircleIcon,
    to: '/videos',
  },
];

export default function ResearchPage() {
  const { locale, localize, t } = useLocale();
  const tr = (key: string, en: string, th: string) =>
    t ? t(key, locale === 'th' ? th : en) : locale === 'th' ? th : en;

  const pageTitle = tr('research.title', 'Research Areas', 'สาขาวิจัย');
  const pageDescription = tr('research.description', pageDescriptions.research, pageDescriptions.research);
  useDocumentTitle(pageTitle, pageDescription);

  return (
    <>
      <PageHeader
        description={pageDescription}
        eyebrow={tr('research.eyebrow', 'Research at PS ChemLab', 'งานวิจัยที่ PS ChemLab')}
        title={pageTitle}
      />
      <Section>
        <Container>
          <SectionHeader
            description={tr(
              'research.focusDescription',
              'Six complementary areas define the research and educational activities represented across the PS ChemLab portal.',
              'หกสาขาหลักที่กำหนดทิศทางการวิจัยและกิจกรรมทางวิชาการของพอร์ทัล PS ChemLab',
            )}
            eyebrow={tr('research.focusEyebrow', 'Scientific focus', 'ขอบเขตการวิจัย')}
            title={tr(
              'research.focusTitle',
              'From molecular mechanisms to accessible learning',
              'จากกลไกระดับโมเลกุลสู่การเรียนรู้ที่เข้าถึงได้',
            )}
          />
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {researchAreas.map(({ icon: Icon, overview, slug, title, topics }) => {
              const areaTitle = localize(title);
              return (
                <ContentCard className="flex h-full flex-col transition-transform duration-200 motion-reduce:transition-none" interactive key={slug} padding="lg">
                  <span className="grid size-12 place-items-center rounded-xl bg-accent/10 text-accent">
                    <Icon aria-hidden="true" className="size-6" />
                  </span>
                  <h2 className="mt-5 text-xl font-semibold leading-7">{areaTitle}</h2>
                  <p className="mt-3 text-sm leading-6 text-muted">{localize(overview)}</p>
                  <ul className="mt-6 flex-1 space-y-3 border-t border-line pt-5">
                    {topics.map((topic) => (
                      <li className="flex gap-3 text-sm leading-6 text-muted" key={topic.en}>
                        <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                        {localize(topic)}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-7">
                    <SecondaryButton aria-label={`${tr('research.exploreArea', 'Explore Research', 'สำรวจงานวิจัย')}: ${areaTitle}`} href="#research-connections">
                      {tr('research.exploreArea', 'Explore Research', 'สำรวจงานวิจัย')}{' '}
                      <ArrowRightIcon aria-hidden="true" className="size-4" />
                    </SecondaryButton>
                  </div>
                </ContentCard>
              );
            })}
          </div>
        </Container>
      </Section>

      <section className="border-t border-line bg-surface/50 py-12 sm:py-16" id="research-connections">
        <Container>
          <SectionHeader
            description={tr(
              'research.connectionsDescription',
              'PS ChemLab connects scientific inquiry with its scholarly outputs, computational tools, structured courses, and accessible video learning.',
              'PS ChemLab เชื่อมโยงคำถามทางวิทยาศาสตร์เข้ากับผลงานตีพิมพ์ เครื่องมือซอฟต์แวร์ รายวิชา และคลังวิดีโอการเรียนรู้',
            )}
            eyebrow={tr('research.connectionsEyebrow', 'An integrated academic portal', 'พอร์ทัลวิชาการแบบบูรณาการ')}
            title={tr('research.connectionsTitle', 'Research Connections', 'ความเชื่อมโยงของงานวิจัย')}
          />
          <div className="mx-auto mt-10 grid max-w-5xl items-stretch gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr_auto_1fr]">
            {connections.map(({ description, icon: Icon, label, to }, index) => {
              const card = (
                <>
                  <span className="mx-auto grid size-11 place-items-center rounded-xl bg-brand/10 text-brand">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <h3 className="mt-4 font-semibold">{localize(label)}</h3>
                  <p className="mt-2 text-xs leading-5 text-muted">{localize(description)}</p>
                </>
              );
              return (
                <div className="contents" key={label.en}>
                  <ContentCard as="div" className="text-center" interactive={Boolean(to)} padding="sm">
                    {to ? (
                      <Link
                        className="block h-full rounded-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                        to={to}
                      >
                        {card}
                      </Link>
                    ) : (
                      card
                    )}
                  </ContentCard>
                  {index < connections.length - 1 && (
                    <div aria-hidden="true" className="grid place-items-center text-accent">
                      <ArrowDownIcon className="size-5 lg:hidden" />
                      <ArrowRightIcon className="hidden size-5 lg:block" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <p className="mx-auto mt-8 max-w-3xl text-center text-sm leading-6 text-muted">
            {tr(
              'research.connectionsSummary',
              'Each layer supports the next: research questions lead to publications, inform software and computational tools, and become reusable learning resources for courses and video lectures.',
              'แต่ละส่วนช่วยเสริมซึ่งกันและกัน: คำถามวิจัยนำไปสู่ผลงานตีพิมพ์ ต่อยอดเป็นซอฟต์แวร์และเครื่องมือคำนวณ และพัฒนาเป็นสื่อการสอนสำหรับรายวิชาและวิดีโอบรรยาย',
            )}
          </p>
        </Container>
      </section>
    </>
  );
}
