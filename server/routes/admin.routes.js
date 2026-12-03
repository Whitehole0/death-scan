import { Router } from 'express';
import {
  createChapterHandler,
  createGenreHandler,
  createSeriesHandler,
  listAdminGenresHandler,
  listAdminSeriesHandler,
  publishChapterHandler,
  publishSeriesHandler,
  unpublishChapterHandler,
  unpublishSeriesHandler,
  updateChapterHandler,
  updateSeriesHandler,
} from '../controllers/admin-catalog.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { requireAdmin } from '../middleware/require-admin.js';
import { validateBody } from '../middleware/validate-body.js';
import { validateParams } from '../middleware/validate-params.js';
import { validateQuery } from '../middleware/validate-query.js';
import {
  adminChapterParamsSchema,
  adminListQuerySchema,
  adminSeriesParamsSchema,
  createChapterSchema,
  createGenreSchema,
  createSeriesSchema,
  updateChapterSchema,
  updateSeriesSchema,
} from '../validators/admin.schemas.js';

const router = Router();

router.use(authenticate, requireAdmin);
router.get('/genres', listAdminGenresHandler);
router.post('/genres', validateBody(createGenreSchema), createGenreHandler);
router.get('/series', validateQuery(adminListQuerySchema), listAdminSeriesHandler);
router.post('/series', validateBody(createSeriesSchema), createSeriesHandler);
router.patch('/series/:seriesId', validateParams(adminSeriesParamsSchema), validateBody(updateSeriesSchema), updateSeriesHandler);
router.post('/series/:seriesId/publish', validateParams(adminSeriesParamsSchema), publishSeriesHandler);
router.post('/series/:seriesId/unpublish', validateParams(adminSeriesParamsSchema), unpublishSeriesHandler);
router.post('/series/:seriesId/chapters', validateParams(adminSeriesParamsSchema), validateBody(createChapterSchema), createChapterHandler);
router.patch('/chapters/:chapterId', validateParams(adminChapterParamsSchema), validateBody(updateChapterSchema), updateChapterHandler);
router.post('/chapters/:chapterId/publish', validateParams(adminChapterParamsSchema), publishChapterHandler);
router.post('/chapters/:chapterId/unpublish', validateParams(adminChapterParamsSchema), unpublishChapterHandler);

export default router;
