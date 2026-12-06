import { z } from 'zod';
export const publicationSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  authors: z.array(z.object({ name: z.string().min(1), personId: z.string().optional() })).min(1),
  type: z.string().min(1),
  year: z.number().int(),
  doi: z
    .string()
    .regex(/^10\.\d{4,9}\/\S+$/, 'DOI must start with 10. without https://doi.org/ prefix')
    .optional(),
  featured: z.boolean(),
  recent: z.boolean(),
  journal: z.string().min(1).optional(),
  abstract: z.string().optional(),
  graphicalAbstract: z.string().optional(),
  relatedSoftware: z.array(z.string()).optional(),
  relatedResearch: z.array(z.string()).optional(),
  pdf: z.string().optional(),
  citationCount: z.number().int().nonnegative().optional(),
  volume: z.string().optional(),
  issue: z.string().optional(),
  pages: z.string().optional(),
});
export const publicationListSchema = z.array(publicationSchema);
