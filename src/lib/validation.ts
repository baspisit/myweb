import { courseListSchema } from '@/schemas/course.schema';
import { documentationListSchema } from '@/schemas/documentation.schema';
import { downloadListSchema } from '@/schemas/download.schema';
import {
  importedCatalogSchema,
  importedCourseSchema,
  importedSoftwareCatalogSchema,
} from '@/schemas/imported-catalog.schema';
import { labClusterSummarySchema } from '@/schemas/lab-status.schema';
import { newsListSchema } from '@/schemas/news.schema';
import { peopleListSchema } from '@/schemas/people.schema';
import { publicationListSchema } from '@/schemas/publication.schema';
import { researchListSchema } from '@/schemas/research.schema';
import { siteSchema } from '@/schemas/site.schema';
import { softwareListSchema } from '@/schemas/software.schema';
import { videoListSchema } from '@/schemas/video.schema';
import catalogJson from '@/data/catalog.json';
import course2302236Json from '@/data/courses/2302236.json';
import course2302237Json from '@/data/courses/2302237.json';
import course2302338Json from '@/data/courses/2302338.json';
import labStatusJson from '@/data/lab-status.json';
import siteJson from '@/data/site.json';
import softwareCatalogJson from '@/data/software/software.json';
import { professorBiography } from '@/content/content-registry';
import * as content from './content';
import { softwareSlug } from './imported-content';

const FORBIDDEN_PATTERNS: ReadonlyArray<{ label: string; pattern: RegExp }> = [
  { label: 'example.com placeholder domain', pattern: /example\.com/i },
  { label: 'molecule-lab starter record', pattern: /\bmolecule-lab(?:-guide)?\b/i },
  { label: 'sample software/documentation placeholder', pattern: /\bsample (?:educational chemistry software|software documentation)\b/i },
  { label: 'starter news placeholder', pattern: /the portal project has begun/i },
  { label: 'pending biography placeholder', pattern: /will be published before final public launch/i },
];

function assertNoPlaceholders(label: string, value: unknown): void {
  const serialized = typeof value === 'string' ? value : JSON.stringify(value);
  for (const { label: ruleLabel, pattern } of FORBIDDEN_PATTERNS) {
    if (pattern.test(serialized)) {
      throw new Error(`Content validation failed: ${label} contains forbidden ${ruleLabel}.`);
    }
  }
}

export function collectLocalAssetPaths(): string[] {
  const paths = new Set<string>();
  const register = (candidate: unknown) => {
    if (typeof candidate === 'string' && (candidate.startsWith('/images/') || candidate.startsWith('/software/'))) {
      paths.add(candidate);
    }
  };

  for (const item of softwareCatalogJson.software) {
    register(item.icon);
    register(item.download);
    for (const screenshot of item.screenshots) {
      register(screenshot);
    }
    for (const pkg of item.packages ?? []) {
      register(pkg.url);
    }
  }

  for (const pub of content.publications as Array<{ graphicalAbstract?: string; pdf?: string }>) {
    register(pub.graphicalAbstract);
    register(pub.pdf);
  }

  for (const item of content.downloads as Array<{ file?: { path?: string } }>) {
    register(item.file?.path);
  }

  return [...paths];
}

export function validateContent() {
  courseListSchema.parse(content.courses);
  documentationListSchema.parse(content.documentation);
  downloadListSchema.parse(content.downloads);
  newsListSchema.parse(content.news);
  const publications = publicationListSchema.parse(content.publications);
  const pubSlugs = new Set<string>();
  const pubDois = new Set<string>();
  for (const pub of publications) {
    if (pubSlugs.has(pub.slug)) {
      throw new Error(`Duplicate publication slug "${pub.slug}" in publications.json.`);
    }
    pubSlugs.add(pub.slug);
    if (pub.doi) {
      const normalizedDoi = pub.doi.toLowerCase();
      if (pubDois.has(normalizedDoi)) {
        throw new Error(`Duplicate publication DOI "${pub.doi}" in publications.json.`);
      }
      pubDois.add(normalizedDoi);
    }
  }
  researchListSchema.parse(content.research);
  softwareListSchema.parse(content.software);
  videoListSchema.parse(content.videos);

  const site = siteSchema.parse(siteJson);
  const people = peopleListSchema.parse(content.people);
  const catalog = importedCatalogSchema.parse(catalogJson);
  const softwareCatalog = importedSoftwareCatalogSchema.parse(softwareCatalogJson);
  const importedCourses = [
    importedCourseSchema.parse(course2302338Json),
    importedCourseSchema.parse(course2302237Json),
    importedCourseSchema.parse(course2302236Json),
  ];
  labClusterSummarySchema.parse(labStatusJson);

  if (catalog.softwareCount !== softwareCatalog.software.length) {
    throw new Error(
      `catalog.json softwareCount (${catalog.softwareCount}) does not match software.json count (${softwareCatalog.software.length}).`,
    );
  }

  const courseByCode = new Map(importedCourses.map((course) => [course.courseCode, course]));
  for (const summary of catalog.courses) {
    const full = courseByCode.get(summary.courseCode);
    if (!full) {
      throw new Error(`catalog.json references unknown courseCode "${summary.courseCode}".`);
    }
    if (full.lectureCount !== summary.lectureCount || full.courseTitle !== summary.courseTitle) {
      throw new Error(`catalog.json metadata mismatch for course "${summary.courseCode}".`);
    }
  }

  const slugs = new Set(softwareCatalog.software.map((item) => softwareSlug(item.name)));
  if (slugs.size !== softwareCatalog.software.length) {
    throw new Error('Duplicate software slug detected in software/software.json.');
  }

  assertNoPlaceholders('site.json', site);
  assertNoPlaceholders('people.json', people);
  assertNoPlaceholders('documentation.json', content.documentation);
  assertNoPlaceholders('news.json', content.news);
  assertNoPlaceholders('software.json', content.software);
  assertNoPlaceholders('research.json', content.research);
  assertNoPlaceholders('software/software.json', softwareCatalog);
  assertNoPlaceholders('publications.json', content.publications);
  assertNoPlaceholders('content-registry.ts', professorBiography);
}
