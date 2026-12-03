import { getPrisma } from '../db.js';
import { AppError } from '../utils/app-error.js';

function seriesWhere({ q, genre, status }) {
  return {
    isPublished: true,
    ...(status ? { status } : {}),
    ...(genre ? { genres: { some: { genre: { slug: genre } } } } : {}),
    ...(q ? {
      OR: [
        { title: { contains: q, mode: 'insensitive' } },
        { altTitle: { contains: q, mode: 'insensitive' } },
      ],
    } : {}),
  };
}

function orderFor(sort) {
  if (sort === 'title') return { title: 'asc' };
  if (sort === 'newest') return { createdAt: 'desc' };
  return { updatedAt: 'desc' };
}

function serializeSeries(series) {
  const { chapters, genres, ...details } = series;
  const latestChapter = chapters?.[0];
  return {
    ...details,
    genres: genres.map(({ genre }) => genre),
    latestChapter: latestChapter ? { ...latestChapter, number: latestChapter.number.toString() } : null,
  };
}

export async function listSeries(query) {
  const where = seriesWhere(query);
  const skip = (query.page - 1) * query.limit;
  const [series, total] = await Promise.all([
    getPrisma().series.findMany({
      where,
      orderBy: orderFor(query.sort),
      skip,
      take: query.limit,
      select: {
        id: true,
        slug: true,
        title: true,
        altTitle: true,
        synopsis: true,
        coverUrl: true,
        author: true,
        artist: true,
        status: true,
        updatedAt: true,
        genres: { select: { genre: { select: { id: true, slug: true, name: true } } } },
        chapters: {
          where: { isPublished: true },
          orderBy: { number: 'desc' },
          take: 1,
          select: { id: true, number: true, title: true, publishedAt: true, accessTier: true },
        },
      },
    }),
    getPrisma().series.count({ where }),
  ]);

  return {
    data: series.map(serializeSeries),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function getSeriesBySlug(slug) {
  const series = await getPrisma().series.findFirst({
    where: { slug, isPublished: true },
    select: {
      id: true,
      slug: true,
      title: true,
      altTitle: true,
      synopsis: true,
      coverUrl: true,
      author: true,
      artist: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      genres: { select: { genre: { select: { id: true, slug: true, name: true } } } },
      _count: { select: { chapters: { where: { isPublished: true } } } },
    },
  });

  if (!series) throw new AppError(404, 'SERIES_NOT_FOUND', 'Series was not found.');

  const { _count, genres, ...details } = series;
  return { ...details, genres: genres.map(({ genre }) => genre), chapterCount: _count.chapters };
}

export async function listGenres() {
  return getPrisma().genre.findMany({
    where: { series: { some: { series: { isPublished: true } } } },
    orderBy: { name: 'asc' },
    select: { id: true, slug: true, name: true },
  });
}

export async function listSeriesChapters(slug, query) {
  const series = await getPrisma().series.findFirst({
    where: { slug, isPublished: true },
    select: { id: true, slug: true, title: true },
  });
  if (!series) throw new AppError(404, 'SERIES_NOT_FOUND', 'Series was not found.');

  const where = { seriesId: series.id, isPublished: true };
  const skip = (query.page - 1) * query.limit;
  const [chapters, total] = await Promise.all([
    getPrisma().chapter.findMany({
      where,
      orderBy: { number: 'desc' },
      skip,
      take: query.limit,
      select: { id: true, number: true, title: true, accessTier: true, publishedAt: true },
    }),
    getPrisma().chapter.count({ where }),
  ]);

  return {
    series,
    data: chapters.map((chapter) => ({ ...chapter, number: chapter.number.toString() })),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}
