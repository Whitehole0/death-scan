import { Router } from 'express';
import { getChapterContentHandler } from '../controllers/chapter.controller.js';
import {
  getSeriesHandler,
  listGenresHandler,
  listSeriesChaptersHandler,
  listSeriesHandler,
} from '../controllers/series.controller.js';
import { optionalAuthenticate } from '../middleware/authenticate.js';
import { validateParams } from '../middleware/validate-params.js';
import { validateQuery } from '../middleware/validate-query.js';
import {
  chapterIdParamsSchema,
  chapterListQuerySchema,
  seriesListQuerySchema,
  seriesSlugParamsSchema,
} from '../validators/catalog.schemas.js';

const router = Router();

router.get('/genres', listGenresHandler);
router.get('/series', validateQuery(seriesListQuerySchema), listSeriesHandler);
router.get('/series/:slug/chapters', validateParams(seriesSlugParamsSchema), validateQuery(chapterListQuerySchema), listSeriesChaptersHandler);
router.get('/series/:slug', validateParams(seriesSlugParamsSchema), getSeriesHandler);
router.get('/chapters/:chapterId', validateParams(chapterIdParamsSchema), optionalAuthenticate, getChapterContentHandler);

export default router;
