import { BeakerIcon } from '@heroicons/react/24/outline';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useLocale } from '@/hooks/useLocale';

export default function NotFoundPage() {
  const { locale, t } = useLocale();
  const tr = (key: string, en: string, th: string) =>
    t ? t(key, locale === 'th' ? th : en) : locale === 'th' ? th : en;

  const title = tr('notFound.title', 'Page not found', 'ไม่พบหน้านี้');
  const description = tr(
    'notFound.description',
    'The page you requested does not exist or may have moved.',
    'ไม่มีหน้าที่คุณร้องขอ หรืออาจถูกย้ายไปแล้ว',
  );

  useDocumentTitle(title, description, { noindex: true });

  return (
    <Section>
      <Container>
        <div className="mx-auto max-w-xl rounded-card border border-dashed border-line bg-surface px-6 py-14 text-center shadow-card">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-accent/10 text-accent">
            <BeakerIcon aria-hidden="true" className="size-6" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold text-ink sm:text-3xl">{title}</h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{description}</p>
          <div className="mt-6">
            <PrimaryButton to="/">{tr('actions.backToHome', 'Return home', 'กลับหน้าแรก')}</PrimaryButton>
          </div>
        </div>
      </Container>
    </Section>
  );
}
