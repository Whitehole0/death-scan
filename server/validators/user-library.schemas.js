import { z } from 'zod';

const pageSchema = z.coerce.number().int().min(1).default(1);
const limitSchema = z.coerce.number().int().min(1).max(50).default(20);

export const listUserItemsQuerySchema = z.object({
  page: pageSchema,
  limit: limitSchema,
});

export const seriesIdParamsSchema = z.object({ seriesId: z.string().uuid() });
export const progressChapterParamsSchema = z.object({ chapterId: z.string().uuid() });

export const updateProgressSchema = z.object({
  lastPageNumber: z.number().int().min(1).optional(),
  scrollPercent: z.number().min(0).max(100).optional(),
  isCompleted: z.boolean().optional(),
}).refine((value) => Object.keys(value).length > 0, {
  message: 'Provide at least one progress field to update.',
});
