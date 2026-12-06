import { Fragment } from 'react';
import { ArrowDownTrayIcon, ArrowTopRightOnSquareIcon, BookOpenIcon } from '@heroicons/react/24/outline';
import { CitationActions } from '@/components/content/CitationActions';
import { Badge } from '@/components/ui/Badge';
import { ContentCard } from '@/components/ui/ContentCard';
import { OptionalImage } from '@/components/ui/OptionalImage';
import { publicationEditorial } from '@/content/content-registry';
import { useLocale } from '@/hooks/useLocale';
import { formatBibtex, formatCitation } from '@/lib/citations';
import type { Publication } from '@/types/content';

export function PublicationCard({
  publication,
  headingLevel = 'h3',
}: {
  publication: Publication;
  headingLevel?: 'h2' | 'h3' | 'h4';
}) {
  const { locale, t } = useLocale();
  const tr = (key: string, en: string, th: string) =>
    t ? t(key, locale === 'th' ? th : en) : locale === 'th' ? th : en;

  const editorial = publicationEditorial[publication.id] ?? {};
  const journal = publication.journal ?? editorial.journal ?? publication.type.replaceAll('-', ' ');
  const abstract = publication.abstract ?? editorial.abstract;
  const pdfUrl = publication.pdf ?? editorial.pdfUrl;
  const Heading = headingLevel;
  const graphicalAbstractSrc =
    publication.graphicalAbstract ?? `/images/publications/${publication.id}/graphical-abstract.webp`;
  const altTemplate = tr(
    'publications.graphicalAbstractAlt',
    'Graphical abstract for {title}',
    'ภาพสรุปบทความสำหรับ {title}',
  );
  const altText = altTemplate.replace('{title}', publication.title);
  const citationsLabel = tr('publications.citations', 'citations', 'การอ้างอิง');
  const normalizedDoi = publication.doi
    ?.trim()
    .replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '')
    .replace(/^doi:\s*/i, '');

  return (
    <ContentCard className="flex h-full flex-col overflow-hidden" padding="none">
      <OptionalImage
        alt={altText}
        className="aspect-[16/7] w-full border-b border-line bg-canvas object-cover"
        fallback={<div aria-hidden="true" className="h-1 w-full bg-gradient-to-r from-brand to-accent" />}
        loading="lazy"
        src={graphicalAbstractSrc}
      />
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {publication.featured && (
              <Badge tone="brand">{tr('publications.featuredBadge', 'Featured', 'คัดสรร')}</Badge>
            )}
            {publication.recent && (
              <Badge tone="accent">{tr('publications.recentBadge', 'Recent', 'ล่าสุด')}</Badge>
            )}
            <Badge tone="neutral">{publication.year}</Badge>
          </div>
          {typeof publication.citationCount === 'number' && (
            <Badge tone="accent">
              {publication.citationCount.toLocaleString()} {citationsLabel}
            </Badge>
          )}
        </div>

        <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
          <BookOpenIcon aria-hidden="true" className="size-3.5 shrink-0" />
          <span>{journal}</span>
        </p>

        <Heading className="mt-2 text-lg font-semibold leading-snug text-ink">{publication.title}</Heading>

        <p className="mt-3 text-sm leading-6 text-muted">
          {publication.authors.map((author, index) => {
            const isPrimary = author.name.toLowerCase().includes('sompornpisut');
            return (
              <Fragment key={`${author.name}-${index}`}>
                {index > 0 && ', '}
                <span className={isPrimary ? 'font-semibold text-ink' : undefined}>{author.name}</span>
              </Fragment>
            );
          })}
        </p>

        {(publication.volume || publication.issue || publication.pages) && (
          <p className="mt-2 text-xs leading-5 text-muted">
            {[
              publication.volume && `Vol. ${publication.volume}`,
              publication.issue && `Issue ${publication.issue}`,
              publication.pages && `pp. ${publication.pages}`,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        )}

        {abstract && (
          <details className="mt-4 rounded-control border border-line bg-canvas/70 px-3.5 py-2.5 text-sm">
            <summary className="cursor-pointer select-none font-medium text-accent hover:underline">
              {tr('publications.showAbstract', 'Read abstract', 'อ่านบทคัดย่อ')}
            </summary>
            <p className="mt-2.5 text-sm leading-6 text-muted">{abstract}</p>
          </details>
        )}

        {(publication.relatedSoftware?.length || publication.relatedResearch?.length) ? (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {publication.relatedSoftware?.map((item) => (
              <Badge key={`software-${item}`} tone="neutral">
                {tr('common.software', 'Software', 'ซอฟต์แวร์')}: {item}
              </Badge>
            ))}
            {publication.relatedResearch?.map((item) => (
              <Badge key={`research-${item}`} tone="neutral">
                {tr('common.research', 'Research', 'งานวิจัย')}: {item}
              </Badge>
            ))}
          </div>
        ) : null}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-4">
          <CitationActions
            bibtex={formatBibtex(publication)}
            citation={formatCitation(publication)}
          />
          <div className="flex flex-wrap items-center gap-3">
            {normalizedDoi && (
              <a
                className="inline-flex items-center gap-1 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent transition hover:bg-accent/20"
                href={`https://doi.org/${normalizedDoi}`}
                rel="noreferrer"
                target="_blank"
                title={normalizedDoi}
              >
                DOI <ArrowTopRightOnSquareIcon aria-hidden="true" className="size-3.5" />
              </a>
            )}
            {pdfUrl && (
              <a
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                href={pdfUrl}
                rel="noreferrer"
                target="_blank"
              >
                PDF <ArrowDownTrayIcon aria-hidden="true" className="size-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </ContentCard>
  );
}
