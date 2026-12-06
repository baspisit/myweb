import type { Publication } from '@/types/content';

function normalizeDoi(rawDoi?: string): string | undefined {
  const trimmed = rawDoi?.trim();
  if (!trimmed) return undefined;
  return trimmed.replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '');
}

function stripTrailingPunctuation(text: string): string {
  return text.trim().replace(/[.]+$/, '');
}

function buildBibtexKey(item: Publication): string {
  const firstAuthor = item.authors[0]?.name ?? '';
  const surnameRaw = firstAuthor.includes(',')
    ? firstAuthor.split(',')[0]
    : firstAuthor.split(/\s+/).pop() ?? '';
  const surname = surnameRaw.toLowerCase().replace(/[^a-z0-9]/g, '');

  const firstTitleWord =
    item.title
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .find((word) => word.length > 2) ?? '';

  if (surname) {
    return `${surname}${item.year}${firstTitleWord}`;
  }

  const slugFallback = (item.slug || item.id || 'publication')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  return `${slugFallback}${item.year}`;
}

export function formatCitation(item: Publication): string {
  const authors = item.authors
    .map((author) => author.name.trim())
    .filter(Boolean)
    .join(', ');
  const title = stripTrailingPunctuation(item.title);
  const header = authors ? `${authors} (${item.year}). ${title}.` : `(${item.year}). ${title}.`;

  const journal = item.journal?.trim();
  const volume = item.volume?.trim();
  const issue = item.issue?.trim();
  const pages = item.pages?.trim();

  const venueParts: string[] = [];
  if (journal) {
    if (volume && issue) {
      venueParts.push(`${journal}, ${volume}(${issue})`);
    } else if (volume) {
      venueParts.push(`${journal}, ${volume}`);
    } else {
      venueParts.push(journal);
    }
  } else if (volume) {
    venueParts.push(issue ? `${volume}(${issue})` : volume);
  }

  if (pages) {
    venueParts.push(pages);
  }

  const venue = venueParts.length > 0 ? ` ${venueParts.join(', ')}.` : '';
  const doi = normalizeDoi(item.doi);
  const doiSuffix = doi ? ` https://doi.org/${doi}` : '';

  return `${header}${venue}${doiSuffix}`;
}

export function formatBibtex(item: Publication): string {
  const key = buildBibtexKey(item);
  const fields: Array<[string, string]> = [];

  const authors = item.authors
    .map((author) => author.name.trim())
    .filter(Boolean)
    .join(' and ');

  if (authors) {
    fields.push(['author', authors]);
  }

  fields.push(['title', item.title.trim()]);

  if (item.journal?.trim()) {
    fields.push(['journal', item.journal.trim()]);
  }

  fields.push(['year', String(item.year)]);

  if (item.volume?.trim()) {
    fields.push(['volume', item.volume.trim()]);
  }

  if (item.issue?.trim()) {
    fields.push(['number', item.issue.trim()]);
  }

  if (item.pages?.trim()) {
    fields.push(['pages', item.pages.trim()]);
  }

  const doi = normalizeDoi(item.doi);
  if (doi) {
    fields.push(['doi', doi]);
  }

  const body = fields.map(([field, value]) => `  ${field} = {${value}}`).join(',\n');
  return `@article{${key},\n${body}\n}`;
}
