import { Link } from 'react-router-dom';
import { Container } from '@/components/layout/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { ContentCard } from '@/components/ui/ContentCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useLocale } from '@/hooks/useLocale';
import { formatDate } from '@/lib/dates';
import news from '@/data/news.json';

export default function NewsPage() {
  const { locale, localize, t } = useLocale();
  const tr = (key: string, en: string, th: string) =>
    t ? t(key, locale === 'th' ? th : en) : locale === 'th' ? th : en;

  const title = tr('news.title', 'News', 'ข่าวสาร');
  const description = tr(
    'news.description',
    'Latest announcements and updates from PS ChemLab.',
    'ประกาศและความเคลื่อนไหวล่าสุดจาก PS ChemLab',
  );
  useDocumentTitle(title, description);

  return (
    <>
      <PageHeader
        description={description}
        eyebrow={tr('news.eyebrow', 'Updates', 'อัปเดต')}
        title={title}
      />
      <Section>
        <Container>
          {news.length ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {news.map((article) => {
                const publishedDate = article.publishedAt
                  ? formatDate(article.publishedAt, locale)
                  : '';
                return (
                  <ContentCard className="flex h-full flex-col" interactive key={article.id}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge>{article.category}</Badge>
                      {publishedDate && (
                        <time className="text-xs text-muted" dateTime={article.publishedAt}>
                          {publishedDate}
                        </time>
                      )}
                    </div>
                    <h2 className="mt-5 text-xl font-semibold">{localize(article.title)}</h2>
                    <p className="mt-3 line-clamp-3 flex-1 leading-7 text-muted">
                      {localize(article.summary)}
                    </p>
                    {article.tags?.length ? (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {article.tags.map((tag) => (
                          <Badge key={tag} tone="neutral">
                            #{tag}
                          </Badge>
                        ))}
                      </div>
                    ) : null}
                    <Link
                      className="mt-6 inline-block text-sm font-semibold text-accent hover:underline"
                      to={`/news/${article.slug}`}
                    >
                      {tr('actions.readArticle', 'Read article', 'อ่านบทความ')}
                    </Link>
                  </ContentCard>
                );
              })}
            </div>
          ) : (
            <EmptyState
              description={tr('news.emptyDescription', 'Updates will appear here.', 'ประกาศและอัปเดตจะแสดงที่นี่')}
              title={tr('news.emptyTitle', 'No news yet', 'ยังไม่มีข่าวสาร')}
            />
          )}
        </Container>
      </Section>
    </>
  );
}
