import { z } from 'zod';

const pageSchema = z.coerce.number().int().min(1).default(1);
const limitSchema = z.coerce.number().int().min(1).max(50).default(20);

export const seriesListQuerySchema = z.object({
  page: pageSchema,
  limit: limitSchema,
  q: z.string().trim().max(100).optional().transform((value) => value || undefined),
  genre: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{1,80}$/).optional(),
  status: z.enum(['ONGOING', 'COMPLETED', 'HIATUS', 'CANCELLED']).optional(),
  sort: z.enum(['updated', 'newest', 'title']).default('updated'),
});

export const chapterListQuerySchema = z.object({
  page: pageSchema,
  limit: limitSchema,
});

export const seriesSlugParamsSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
});

export const chapterIdParamsSchema = z.object({
  chapterId: z.string().uuid(),
});
