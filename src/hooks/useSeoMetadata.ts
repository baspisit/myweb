import { useEffect } from 'react';
import { pageDescriptions } from '@/content/content-registry';

export interface SeoMetadataOptions {
  noindex?: boolean;
  canonicalPath?: string;
  type?: 'website' | 'article';
  locale?: 'en' | 'th';
}

export interface SeoMetadataObjectInput extends SeoMetadataOptions {
  title: string;
  description?: string;
}

const TITLE_TO_DESCRIPTION_KEY: Record<string, string> = {
  'video library': 'videos',
  'research highlights': 'publications',
  publications: 'publications',
  'lab workstations': 'labpcs',
  'lab pcs': 'labpcs',
  labpcs: 'labpcs',
  'research areas': 'research',
  about: 'about',
  'about ps chemlab': 'about',
};

export function descriptionFor(title: string): string {
  if (!title) return pageDescriptions.home;
  const normalized = title.trim().toLowerCase();
  const mappedKey = TITLE_TO_DESCRIPTION_KEY[normalized] ?? normalized.replace(/ .*/, '');
  return (
    pageDescriptions[mappedKey] ??
    `${title} — chemistry education, software, publications, and research resources from PS ChemLab.`
  );
}

function ensureMeta(selector: string, attribute: string, value: string): HTMLMetaElement {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    const [name, attributeValue] = attribute.split('=');
    element.setAttribute(name, attributeValue);
    document.head.appendChild(element);
  }
  element.content = value;
  return element;
}

function ensureCanonicalLink(href: string): HTMLLinkElement {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = href;
  return link;
}

function ensureJsonLdScript(payload: Record<string, unknown>): HTMLScriptElement {
  let script = document.head.querySelector<HTMLScriptElement>(
    'script[type="application/ld+json"][data-seo-jsonld="true"]',
  );
  if (!script) {
    script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-seo-jsonld', 'true');
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(payload);
  return script;
}

function resolveCanonicalUrl(canonicalPath?: string): string {
  const path = canonicalPath || window.location.pathname || '/';
  try {
    return new URL(path, window.location.origin).toString();
  } catch {
    return window.location.href;
  }
}

function buildStructuredData(params: {
  title: string;
  description: string;
  canonicalUrl: string;
  locale: 'en' | 'th';
  type: 'website' | 'article';
}): Record<string, unknown> {
  const origin = window.location.origin;
  const normalizedTitle = params.title.trim().toLowerCase();
  const pathname = new URL(params.canonicalUrl).pathname;
  const includePerson =
    !params.title ||
    pathname === '/' ||
    pathname === '/about' ||
    normalizedTitle === 'about' ||
    normalizedTitle.includes('about');

  const websiteEntity = {
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    name: 'PS ChemLab',
    url: origin,
    description: pageDescriptions.home,
    inLanguage: params.locale === 'th' ? 'th' : 'en',
  };

  const graph: Array<Record<string, unknown>> = [websiteEntity];

  if (includePerson) {
    graph.push({
      '@type': 'Person',
      '@id': `${origin}/about#person`,
      name: 'Pornthep Sompornpisut',
      alternateName: 'พรเทพ สมพรพิสุทธิ์',
      jobTitle: 'Professor',
      affiliation: {
        '@type': 'Organization',
        name: 'Chulalongkorn University',
      },
      url: `${origin}/about`,
    });
  }

  if (params.type === 'article' && params.title) {
    graph.push({
      '@type': 'Article',
      headline: params.title,
      description: params.description,
      url: params.canonicalUrl,
      inLanguage: params.locale === 'th' ? 'th' : 'en',
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function useSeoMetadata(input: SeoMetadataObjectInput): void;
export function useSeoMetadata(
  title: string,
  description?: string,
  options?: SeoMetadataOptions,
): void;
export function useSeoMetadata(
  titleOrInput: string | SeoMetadataObjectInput,
  descriptionArg?: string,
  optionsArg?: SeoMetadataOptions,
): void {
  const title = typeof titleOrInput === 'string' ? titleOrInput : titleOrInput.title;
  const rawDescription =
    typeof titleOrInput === 'string' ? descriptionArg : titleOrInput.description;
  const options: SeoMetadataOptions =
    typeof titleOrInput === 'string' ? optionsArg ?? {} : titleOrInput;

  const description = rawDescription ?? descriptionFor(title);
  const noindex = Boolean(options.noindex);
  const canonicalPath = options.canonicalPath;
  const type = options.type ?? 'website';
  const explicitLocale = options.locale;

  useEffect(() => {
    const fullTitle = title ? `${title} | PS ChemLab` : 'PS ChemLab';
    const canonicalUrl = resolveCanonicalUrl(canonicalPath);
    const image = new URL('/images/branding/og-default.png', window.location.origin).toString();
    const docLang = document.documentElement.lang === 'th' ? 'th' : 'en';
    const locale = explicitLocale ?? docLang;
    const ogLocale = locale === 'th' ? 'th_TH' : 'en_US';

    document.title = fullTitle;
    ensureCanonicalLink(canonicalUrl);
    ensureMeta('meta[name="description"]', 'name=description', description);
    ensureMeta('meta[name="robots"]', 'name=robots', noindex ? 'noindex,follow' : 'index,follow');
    ensureMeta('meta[property="og:type"]', 'property=og:type', type);
    ensureMeta('meta[property="og:locale"]', 'property=og:locale', ogLocale);
    ensureMeta('meta[property="og:title"]', 'property=og:title', fullTitle);
    ensureMeta('meta[property="og:description"]', 'property=og:description', description);
    ensureMeta('meta[property="og:image"]', 'property=og:image', image);
    ensureMeta('meta[property="og:url"]', 'property=og:url', canonicalUrl);
    ensureMeta('meta[name="twitter:card"]', 'name=twitter:card', 'summary_large_image');
    ensureMeta('meta[name="twitter:title"]', 'name=twitter:title', fullTitle);
    ensureMeta('meta[name="twitter:description"]', 'name=twitter:description', description);
    ensureMeta('meta[name="twitter:image"]', 'name=twitter:image', image);
    ensureJsonLdScript(
      buildStructuredData({
        title,
        description,
        canonicalUrl,
        locale,
        type,
      }),
    );
  }, [canonicalPath, description, explicitLocale, noindex, title, type]);
}
