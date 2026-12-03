import { z } from 'zod';

const slugSchema = z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(180);
const nullableText = (max) => z.string().trim().max(max).nullable().optional();
const imageUrlSchema = z.string().url().refine((value) => /^https?:\/\//i.test(value), 'Image URL must use HTTP or HTTPS.');

const pageSchema = z.object({
  pageNumber: z.number().int().min(1),
  imageUrl: imageUrlSchema,
  altText: z.string().trim().max(240).nullable().optional(),
});

const genreIdsSchema = z.array(z.string().uuid()).max(50).refine((ids) => new Set(ids).size === ids.length, {
  message: 'Genre IDs must be unique.',
});

export const adminListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const adminSeriesParamsSchema = z.object({ seriesId: z.string().uuid() });
export const adminChapterParamsSchema = z.object({ chapterId: z.string().uuid() });

export const createGenreSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80),
  name: z.string().trim().min(1).max(80),
});

export const createSeriesSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(1).max(240),
  altTitle: nullableText(240),
  synopsis: nullableText(5000),
  coverUrl: imageUrlSchema.nullable().optional(),
  author: nullableText(180),
  artist: nullableText(180),
  status: z.enum(['ONGOING', 'COMPLETED', 'HIATUS', 'CANCELLED']).default('ONGOING'),
  genreIds: genreIdsSchema.default([]),
});

export const updateSeriesSchema = createSeriesSchema.partial().refine((value) => Object.keys(value).length > 0, {
  message: 'Provide at least one series field to update.',
});

const chapterFieldsSchema = z.object({
  number: z.string().regex(/^\d{1,6}(?:\.\d{1,2})?$/),
  title: nullableText(240),
  accessTier: z.enum(['FREE', 'PREMIUM']).default('FREE'),
  publishedAt: z.string().datetime().nullable().optional(),
  pages: z.array(pageSchema).max(500).default([]),
});

function validateUniquePageNumbers(chapter, context) {
  if (!chapter.pages) return;
  const pageNumbers = chapter.pages.map((page) => page.pageNumber);
  if (new Set(pageNumbers).size !== pageNumbers.length) {
    context.addIssue({ code: 'custom', path: ['pages'], message: 'Page numbers must be unique within a chapter.' });
  }
}

export const createChapterSchema = chapterFieldsSchema.superRefine(validateUniquePageNumbers);

export const updateChapterSchema = chapterFieldsSchema.partial().superRefine(validateUniquePageNumbers).refine((value) => Object.keys(value).length > 0, {
  message: 'Provide at least one chapter field to update.',
});
