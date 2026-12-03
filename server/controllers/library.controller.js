import {
  addBookmark,
  listBookmarks,
  listReadingProgress,
  removeBookmark,
  saveReadingProgress,
} from '../services/library.service.js';

export async function listBookmarksHandler(req, res, next) {
  try {
    return res.status(200).json(await listBookmarks(req.user.id, req.validatedQuery));
  } catch (error) {
    return next(error);
  }
}

export async function addBookmarkHandler(req, res, next) {
  try {
    await addBookmark(req.user.id, req.validatedParams.seriesId);
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
}

export async function removeBookmarkHandler(req, res, next) {
  try {
    await removeBookmark(req.user.id, req.validatedParams.seriesId);
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
}

export async function listReadingProgressHandler(req, res, next) {
  try {
    return res.status(200).json(await listReadingProgress(req.user.id, req.validatedQuery));
  } catch (error) {
    return next(error);
  }
}

export async function saveReadingProgressHandler(req, res, next) {
  try {
    const progress = await saveReadingProgress(req.user.id, req.validatedParams.chapterId, req.body);
    res.set('Cache-Control', 'private, no-store');
    return res.status(200).json({ progress });
  } catch (error) {
    return next(error);
  }
}
