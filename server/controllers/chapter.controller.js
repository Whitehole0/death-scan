import { getChapterContent } from '../services/chapter.service.js';

export async function getChapterContentHandler(req, res, next) {
  try {
    const chapter = await getChapterContent(req.validatedParams.chapterId, req.user?.id);
    res.set('Cache-Control', 'private, no-store');
    return res.status(200).json({ chapter });
  } catch (error) {
    return next(error);
  }
}
