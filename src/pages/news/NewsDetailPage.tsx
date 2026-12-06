import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { useParams } from 'react-router-dom';
import { Container } from '@/components/layout/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ContentCard } from '@/components/ui/ContentCard';
import { SecondaryButton } from '@/components/ui/SecondaryButton';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useLocale } from '@/hooks/useLocale';
import { formatDate } from '@/lib/dates';
import news from '@/data/news.json';
import type { LocalizedText } from '@/types/localization';

type NewsItem = (typeof news)[number] & {
  body?: LocalizedText;
  content?: LocalizedText;
};

export default function NewsDetailPage() {
  const { slug } = useParams();
  const { locale, localize, t } = useLocale();
  const tr = (key: string, en: string, th: string) =>
    t ? t(key, locale === 'th' ? th : en) : locale === 'th' ? th : en;

  const article = (news as NewsItem[]).find((item) => item.slug === slug);
  const notFoundTitle = tr('news.notFoundTitle', 'Article not found', 'ไม่พบบทความ');
  const notFoundDescription = tr(
    'news.notFoundDescription',
    'The requested news article is unavailable.',
    'ไม่พบบทความข่าวสารที่ต้องการ',
  );

  const pageTitle = article ? localize(article.title) : notFoundTitle;
  const pageDescription = article ? localize(article.summary) : notFoundDescription;

  useDocumentTitle(
    pageTitle,
    pageDescription,
    article ? { type: 'article' } : { noindex: true },
  );

  if (!article) {
    return (
      <>
        <PageHeader description={notFoundDescription} title={notFoundTitle} />
        <Section>
          <Container>
            <SecondaryButton to="/news">
              <ArrowLeftIcon aria-hidden="true" className="size-4" />
              {tr('actions.backToNews', 'Back to news', 'กลับไปยังข่าวสาร')}
            </SecondaryButton>
          </Container>
        </Section>
      </>
    );
  }

  const publishedDate = article.publishedAt ? formatDate(article.publishedAt, locale) : '';
  const bodyText = article.body
    ? localize(article.body)
    : article.content
      ? localize(article.content)
      : localize(article.summary);

  return (
    <>
      <PageHeader description={localize(article.summary)} eyebrow={article.category} title={pageTitle} />
      <Section>
        <Container>
          <div className="mx-auto max-w-3xl space-y-6">
            <Breadcrumbs
              items={[
                { label: tr('navigation.home', 'Home', 'หน้าแรก'), path: '/' },
                { label: tr('navigation.news', 'News', 'ข่าวสาร'), path: '/news' },
                { label: pageTitle },
              ]}
            />
            <ContentCard>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{article.category}</Badge>
                  {article.tags?.map((tag) => (
                    <Badge key={tag} tone="neutral">
                      #{tag}
                    </Badge>
                  ))}
                </div>
                {publishedDate && (
                  <p className="text-sm text-muted">
                    {tr('news.publishedOn', 'Published', 'เผยแพร่เมื่อ')}:{' '}
                    <time dateTime={article.publishedAt}>{publishedDate}</time>
                  </p>
                )}
              </div>
              <div className="mt-6 space-y-4 leading-8 text-muted">
                {bodyText.split('\n\n').map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </ContentCard>
            <div>
              <SecondaryButton to="/news">
                <ArrowLeftIcon aria-hidden="true" className="size-4" />
                {tr('actions.backToNews', 'Back to news', 'กลับไปยังข่าวสาร')}
              </SecondaryButton>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
