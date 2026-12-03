import { Router } from 'express';
import {
  addBookmarkHandler,
  listBookmarksHandler,
  listReadingProgressHandler,
  removeBookmarkHandler,
  saveReadingProgressHandler,
} from '../controllers/library.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateBody } from '../middleware/validate-body.js';
import { validateParams } from '../middleware/validate-params.js';
import { validateQuery } from '../middleware/validate-query.js';
import {
  listUserItemsQuerySchema,
  progressChapterParamsSchema,
  seriesIdParamsSchema,
  updateProgressSchema,
} from '../validators/user-library.schemas.js';

const router = Router();

router.use(authenticate);
router.get('/bookmarks', validateQuery(listUserItemsQuerySchema), listBookmarksHandler);
router.put('/bookmarks/:seriesId', validateParams(seriesIdParamsSchema), addBookmarkHandler);
router.delete('/bookmarks/:seriesId', validateParams(seriesIdParamsSchema), removeBookmarkHandler);
router.get('/progress', validateQuery(listUserItemsQuerySchema), listReadingProgressHandler);
router.put('/progress/:chapterId', validateParams(progressChapterParamsSchema), validateBody(updateProgressSchema), saveReadingProgressHandler);

export default router;
