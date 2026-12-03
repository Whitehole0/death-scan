import {
  createChapter,
  createGenre,
  createSeries,
  listAdminGenres,
  listAdminSeries,
  setChapterPublished,
  setSeriesPublished,
  updateChapter,
  updateSeries,
} from '../services/admin-catalog.service.js';

export async function listAdminGenresHandler(_req, res, next) {
  try {
    return res.status(200).json({ data: await listAdminGenres() });
  } catch (error) {
    return next(error);
  }
}

export async function createGenreHandler(req, res, next) {
  try {
    return res.status(201).json({ genre: await createGenre(req.body) });
  } catch (error) {
    return next(error);
  }
}

export async function listAdminSeriesHandler(req, res, next) {
  try {
    return res.status(200).json(await listAdminSeries(req.validatedQuery));
  } catch (error) {
    return next(error);
  }
}

export async function createSeriesHandler(req, res, next) {
  try {
    return res.status(201).json({ series: await createSeries(req.body) });
  } catch (error) {
    return next(error);
  }
}

export async function updateSeriesHandler(req, res, next) {
  try {
    const series = await updateSeries(req.validatedParams.seriesId, req.body);
    return res.status(200).json({ series });
  } catch (error) {
    return next(error);
  }
}

export async function publishSeriesHandler(req, res, next) {
  try {
    const series = await setSeriesPublished(req.validatedParams.seriesId, true);
    return res.status(200).json({ series });
  } catch (error) {
    return next(error);
  }
}

export async function unpublishSeriesHandler(req, res, next) {
  try {
    const series = await setSeriesPublished(req.validatedParams.seriesId, false);
    return res.status(200).json({ series });
  } catch (error) {
    return next(error);
  }
}

export async function createChapterHandler(req, res, next) {
  try {
    const chapter = await createChapter(req.validatedParams.seriesId, req.body);
    return res.status(201).json({ chapter });
  } catch (error) {
    return next(error);
  }
}

export async function updateChapterHandler(req, res, next) {
  try {
    const chapter = await updateChapter(req.validatedParams.chapterId, req.body);
    return res.status(200).json({ chapter });
  } catch (error) {
    return next(error);
  }
}

export async function publishChapterHandler(req, res, next) {
  try {
    const chapter = await setChapterPublished(req.validatedParams.chapterId, true);
    return res.status(200).json({ chapter });
  } catch (error) {
    return next(error);
  }
}

export async function unpublishChapterHandler(req, res, next) {
  try {
    const chapter = await setChapterPublished(req.validatedParams.chapterId, false);
    return res.status(200).json({ chapter });
  } catch (error) {
    return next(error);
  }
}
