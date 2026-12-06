import { z } from 'zod';
import { localizedTextSchema } from './common.schema';

export const personSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  nameLocal: z.string().optional(),
  orcid: z.string().regex(/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/).optional(),
  links: z
    .object({
      orcid: z.url().optional(),
      openalex: z.url().optional(),
      scholar: z.url().optional(),
    })
    .optional(),
  titles: z.array(localizedTextSchema),
  biography: localizedTextSchema,
  roles: z.array(localizedTextSchema),
  expertise: z.array(localizedTextSchema),
  contact: z.object({
    email: z.union([z.email(), z.literal('')]).optional(),
    website: z.union([z.url(), z.literal('')]).optional(),
  }),
});

export const peopleListSchema = z.array(personSchema).min(1);
