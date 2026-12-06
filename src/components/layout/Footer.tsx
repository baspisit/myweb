import { Link } from 'react-router-dom';
import { Container } from './Container';
import { IndependentSiteNotice } from './IndependentSiteNotice';
import { useLocale } from '@/hooks/useLocale';

export function Footer() {
  const { localize } = useLocale();

  const researchAndTeachingLinks = [
    { to: '/courses', label: { en: 'Courses', th: 'รายวิชา' } },
    { to: '/videos', label: { en: 'Video Library', th: 'คลังวิดีโอ' } },
    { to: '/research', label: { en: 'Research', th: 'งานวิจัย' } },
    { to: '/publications', label: { en: 'Publications', th: 'ผลงานตีพิมพ์' } },
    { to: '/news', label: { en: 'News', th: 'ข่าวสาร' } },
  ];

  const toolsAndLabLinks = [
    { to: '/software', label: { en: 'Software', th: 'ซอฟต์แวร์' } },
    { to: '/downloads', label: { en: 'Downloads', th: 'ดาวน์โหลด' } },
    { to: '/documentation', label: { en: 'Documentation', th: 'เอกสาร' } },
    { to: '/lab-pcs', label: { en: 'Lab PCs', th: 'เครื่องในแล็บ' } },
    { to: '/about', label: { en: 'About', th: 'เกี่ยวกับ' } },
  ];

  return (
    <footer className="border-t border-line/85 bg-surface py-12 sm:py-14">
      <Container>
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand & Institutional Disclaimer */}
          <div className="md:col-span-5">
            <Link
              className="inline-flex items-center gap-2.5 font-semibold tracking-tight text-brand transition-opacity hover:opacity-85"
              to="/"
            >
              <img alt="" className="size-8 shrink-0" src="/images/branding/ps-chemlab-mark.svg" />
              <div>
                <span className="block text-base leading-tight">PS ChemLab</span>
                <span className="block text-xs font-medium text-muted">
                  {localize({
                    en: 'Computational & Physical Chemistry',
                    th: 'เคมีคอมพิวเตอร์และเคมีเชิงฟิสิกส์',
                  })}
                </span>
              </div>
            </Link>
            <div className="mt-4 max-w-md leading-6">
              <IndependentSiteNotice />
            </div>
          </div>

          {/* Navigation Columns */}
          <nav
            aria-label={localize({ en: 'Footer navigation', th: 'ลิงก์ส่วนท้าย' })}
            className="grid grid-cols-2 gap-8 md:col-span-7 md:pl-8"
          >
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                {localize({ en: 'Research & Teaching', th: 'การสอนและงานวิจัย' })}
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm font-medium text-muted">
                {researchAndTeachingLinks.map((item) => (
                  <li key={item.to}>
                    <Link className="transition-colors hover:text-accent" to={item.to}>
                      {localize(item.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                {localize({ en: 'Tools & Lab', th: 'เครื่องมือและห้องปฏิบัติการ' })}
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm font-medium text-muted">
                {toolsAndLabLinks.map((item) => (
                  <li key={item.to}>
                    <Link className="transition-colors hover:text-accent" to={item.to}>
                      {localize(item.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-line/80 pt-6 text-xs text-muted sm:flex-row sm:items-center sm:text-sm">
          <p>© {new Date().getFullYear()} PS ChemLab</p>
          <p>
            {localize({
              en: 'Chemistry education, research, and computational tools.',
              th: 'แหล่งเรียนรู้ งานวิจัย และเครื่องมือคำนวณทางเคมี',
            })}
          </p>
        </div>
      </Container>
    </footer>
  );
}
