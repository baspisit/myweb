import { describe, expect, it } from 'vitest';
import { formatBibtex, formatCitation } from '@/lib/citations';
import type { Publication } from '@/types/content';

const fullPublication: Publication = {
  id: 'kcsa-gate-2001',
  slug: 'structure-of-the-kcsa-channel-intracellular-gate-in-the-open-state',
  title: 'Structure of the KcsA channel intracellular gate in the open state',
  authors: [
    { name: 'Liu, Yi-Shiuan' },
    { name: 'Sompornpisut, Pornthep' },
    { name: 'Perozo, Eduardo' },
  ],
  type: 'article',
  year: 2001,
  journal: 'Nature Structural Biology',
  volume: '8',
  issue: '10',
  pages: '883–887',
  doi: '10.1038/nsb1001-883',
  featured: true,
  recent: false,
};

const minimalPublication: Publication = {
  id: 'minimal-study-2024',
  slug: 'minimal-study-2024',
  title: 'Minimal molecular modeling note.',
  authors: [{ name: 'Sompornpisut, Pornthep' }],
  type: 'article',
  year: 2024,
  featured: false,
  recent: true,
};

describe('citations', () => {
  it('formats full APA citation with journal, volume(issue), pages, and DOI URL', () => {
    expect(formatCitation(fullPublication)).toBe(
      'Liu, Yi-Shiuan, Sompornpisut, Pornthep, Perozo, Eduardo (2001). Structure of the KcsA channel intracellular gate in the open state. Nature Structural Biology, 8(10), 883–887. https://doi.org/10.1038/nsb1001-883',
    );
  });

  it('formats minimal APA citation cleanly when optional metadata is absent and normalizes DOI prefixes', () => {
    expect(formatCitation(minimalPublication)).toBe(
      'Sompornpisut, Pornthep (2024). Minimal molecular modeling note.',
    );

    const withPrefixedDoi: Publication = {
      ...minimalPublication,
      journal: 'Journal of Chemical Information',
      volume: '64',
      doi: 'https://doi.org/10.1021/acs.jcim.0001',
    };
    expect(formatCitation(withPrefixedDoi)).toBe(
      'Sompornpisut, Pornthep (2024). Minimal molecular modeling note. Journal of Chemical Information, 64. https://doi.org/10.1021/acs.jcim.0001',
    );
  });

  it('formats full BibTeX @article entry including doi, journal, volume, number, and pages', () => {
    const bib = formatBibtex(fullPublication);
    expect(bib).toBe(
      [
        '@article{liu2001structure,',
        '  author = {Liu, Yi-Shiuan and Sompornpisut, Pornthep and Perozo, Eduardo},',
        '  title = {Structure of the KcsA channel intracellular gate in the open state},',
        '  journal = {Nature Structural Biology},',
        '  year = {2001},',
        '  volume = {8},',
        '  number = {10},',
        '  pages = {883–887},',
        '  doi = {10.1038/nsb1001-883}',
        '}',
      ].join('\n'),
    );
  });

  it('formats BibTeX cleanly when DOI, volume, issue, journal, and pages are omitted', () => {
    const bib = formatBibtex(minimalPublication);
    expect(bib).toBe(
      [
        '@article{sompornpisut2024minimal,',
        '  author = {Sompornpisut, Pornthep},',
        '  title = {Minimal molecular modeling note.},',
        '  year = {2024}',
        '}',
      ].join('\n'),
    );
    expect(bib).not.toContain('doi =');
    expect(bib).not.toContain('volume =');
    expect(bib).not.toContain('number =');
    expect(bib).not.toContain('pages =');
  });
});
