import { z } from 'zod';

export const importedLectureSchema = z.object({
  chapter: z.string().trim(),
  topic: z.string().trim().min(1),
  youtube: z.url(),
});

export const importedCourseSchema = z
  .object({
    courseCode: z.string().trim().min(1),
    courseTitle: z.string().trim().min(1),
    lectureCount: z.number().int().nonnegative(),
    lectures: z.array(importedLectureSchema),
  })
  .refine((course) => course.lectureCount === course.lectures.length, {
    message: 'Course lectureCount must match lectures.length',
  });

export const importedCatalogSchema = z.object({
  courses: z
    .array(
      z.object({
        courseCode: z.string().trim().min(1),
        courseTitle: z.string().trim().min(1),
        lectureCount: z.number().int().nonnegative(),
      }),
    )
    .min(1),
  softwareCount: z.number().int().nonnegative(),
});

export const importedSoftwarePackageSchema = z.object({
  label: z.string().trim().min(1),
  url: z.string().trim().min(1),
});

export const importedSoftwareItemSchema = z.object({
  name: z.string().trim().min(1),
  platform: z.string(),
  download: z.string().trim().min(1),
  description: z.string().optional(),
  icon: z.string().optional(),
  screenshots: z.array(z.string()),
  packages: z.array(importedSoftwarePackageSchema).optional(),
});

export const importedSoftwareCatalogSchema = z.object({
  software: z.array(importedSoftwareItemSchema).min(1),
});
