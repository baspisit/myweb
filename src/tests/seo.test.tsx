import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { pageDescriptions } from '@/content/content-registry';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useSeoMetadata, type SeoMetadataOptions } from '@/hooks/useSeoMetadata';

function SeoProbe({
  title,
  description,
  options,
}: {
  title: string;
  description?: string;
  options?: SeoMetadataOptions;
}) {
  useSeoMetadata(title, description, options);
  return null;
}

function TitleProbe({
  title,
  description,
  options,
}: {
  title: string;
  description?: string;
  options?: SeoMetadataOptions;
}) {
  useDocumentTitle(title, description, options);
  return null;
}

describe('useSeoMetadata & useDocumentTitle', () => {
  beforeEach(() => {
    document.head.innerHTML = '';
    document.title = '';
    document.documentElement.lang = 'en';
  });

  it('sets canonical link, index/follow robots, og-default.png image, and JSON-LD', () => {
    render(
      <SeoProbe
        title="About"
        options={{ canonicalPath: '/about', type: 'website', locale: 'en' }}
      />,
    );

    expect(document.title).toBe('About | PS ChemLab');

    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    expect(canonical?.href).toBe(`${window.location.origin}/about`);

    const robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    expect(robots?.content).toBe('index,follow');

    const ogImage = document.head.querySelector<HTMLMetaElement>('meta[property="og:image"]');
    expect(ogImage?.content).toBe(`${window.location.origin}/images/branding/og-default.png`);

    const description = document.head.querySelector<HTMLMetaElement>('meta[name="description"]');
    expect(description?.content).toBe(pageDescriptions.about);

    const jsonLd = document.head.querySelector<HTMLScriptElement>(
      'script[type="application/ld+json"][data-seo-jsonld="true"]',
    );
    expect(jsonLd).not.toBeNull();
    const parsed = JSON.parse(jsonLd!.textContent || '{}');
    const types = parsed['@graph'].map((entry: { '@type': string }) => entry['@type']);
    expect(types).toContain('WebSite');
    expect(types).toContain('Person');
  });

  it('sets noindex,follow when noindex option is enabled and maps pageDescriptions accurately', () => {
    render(
      <TitleProbe
        title="Lab Workstations"
        options={{ noindex: true, canonicalPath: '/lab-pcs' }}
      />,
    );

    const robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    expect(robots?.content).toBe('noindex,follow');

    const description = document.head.querySelector<HTMLMetaElement>('meta[name="description"]');
    expect(description?.content).toBe(pageDescriptions.labpcs);
  });

  it('resolves Research Highlights description to publications description', () => {
    render(<TitleProbe title="Research Highlights" />);

    const description = document.head.querySelector<HTMLMetaElement>('meta[name="description"]');
    expect(description?.content).toBe(pageDescriptions.publications);
  });
});
