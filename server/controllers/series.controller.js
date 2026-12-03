import {
  getSeriesBySlug,
  listGenres,
  listSeries,
  listSeriesChapters,
} from '../services/series.service.js';

export async function listSeriesHandler(req, res, next) {
  try {
    return res.status(200).json(await listSeries(req.validatedQuery));
  } catch (error) {
    return next(error);
  }
}

export async function listGenresHandler(_req, res, next) {
  try {
    return res.status(200).json({ data: await listGenres() });
  } catch (error) {
    return next(error);
  }
}

export async function getSeriesHandler(req, res, next) {
  try {
    return res.status(200).json({ series: await getSeriesBySlug(req.validatedParams.slug) });
  } catch (error) {
    return next(error);
  }
}

export async function listSeriesChaptersHandler(req, res, next) {
  try {
    return res.status(200).json(await listSeriesChapters(req.validatedParams.slug, req.validatedQuery));
  } catch (error) {
    return next(error);
  }
}
