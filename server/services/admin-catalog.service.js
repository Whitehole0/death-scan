import { getPrisma } from '../db.js';
import { AppError } from '../utils/app-error.js';

function mapWriteError(error, entity) {
  if (error?.code === 'P2002') {
    throw new AppError(409, 'DUPLICATE_CATALOG_ENTRY', `A ${entity} with that identifier already exists.`);
  }
  if (error?.code === 'P2003') {
    throw new AppError(400, 'INVALID_RELATION', 'One or more referenced records do not exist.');
  }
  throw error;
}

async function validateGenreIds(genreIds = []) {
  if (genreIds.length === 0) return;
  const count = await getPrisma().genre.count({ where: { id: { in: genreIds } } });
  if (count !== genreIds.length) {
    throw new AppError(400, 'INVALID_GENRE', 'One or more genre IDs do not exist.');
  }
}

function seriesData(values) {
  const { genreIds, ...fields } = values;
  return {
    ...fields,
    ...(genreIds !== undefined ? {
      genres: { create: genreIds.map((genreId) => ({ genre: { connect: { id: genreId } } })) },
    } : {}),
  };
}

function pageData(pages) {
  return pages.map((page) => ({ ...page }));
}

export async function listAdminSeries(query) {
  const skip = (query.page - 1) * query.limit;
  const [data, total] = await Promise.all([
    getPrisma().series.findMany({
      orderBy: { updatedAt: 'desc' },
      skip,
      take: query.limit,
      select: {
        id: true,
        slug: true,
        title: true,
        status: true,
        isPublished: true,
        updatedAt: true,
        genres: { select: { genre: { select: { id: true, slug: true, name: true } } } },
        _count: { select: { chapters: true } },
      },
    }),
    getPrisma().series.count(),
  ]);

  return {
    data: data.map(({ genres, _count, ...series }) => ({
      ...series,
      genres: genres.map(({ genre }) => genre),
      chapterCount: _count.chapters,
    })),
    pagination: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) },
  };
}

export async function listAdminGenres() {
  return getPrisma().genre.findMany({ orderBy: { name: 'asc' } });
}

export async function createGenre(values) {
  try {
    return await getPrisma().genre.create({ data: values, select: { id: true, slug: true, name: true } });
  } catch (error) {
    mapWriteError(error, 'genre');
  }
}

export async function createSeries(values) {
  await validateGenreIds(values.genreIds);
  try {
    return await getPrisma().series.create({ data: seriesData(values), select: { id: true, slug: true, title: true } });
  } catch (error) {
    mapWriteError(error, 'series');
  }
}

export async function updateSeries(seriesId, values) {
  const current = await getPrisma().series.findUnique({ where: { id: seriesId }, select: { id: true } });
  if (!current) throw new AppError(404, 'SERIES_NOT_FOUND', 'Series was not found.');
  await validateGenreIds(values.genreIds);

  const { genreIds, ...fields } = values;
  try {
    return await getPrisma().series.update({
      where: { id: seriesId },
      data: {
        ...fields,
        ...(genreIds !== undefined ? {
          genres: {
            deleteMany: {},
            create: genreIds.map((genreId) => ({ genre: { connect: { id: genreId } } })),
          },
        } : {}),
      },
      select: { id: true, slug: true, title: true, status: true, isPublished: true, updatedAt: true },
    });
  } catch (error) {
    mapWriteError(error, 'series');
  }
}

export async function setSeriesPublished(seriesId, isPublished) {
  try {
    return await getPrisma().series.update({
      where: { id: seriesId },
      data: { isPublished },
      select: { id: true, slug: true, title: true, isPublished: true },
    });
  } catch (error) {
    if (error?.code === 'P2025') throw new AppError(404, 'SERIES_NOT_FOUND', 'Series was not found.');
    throw error;
  }
}

export async function createChapter(seriesId, values) {
  const series = await getPrisma().series.findUnique({ where: { id: seriesId }, select: { id: true } });
  if (!series) throw new AppError(404, 'SERIES_NOT_FOUND', 'Series was not found.');

  try {
    return await getPrisma().chapter.create({
      data: {
        seriesId,
        number: Number(values.number),
        title: values.title,
        accessTier: values.accessTier,
        publishedAt: values.publishedAt ? new Date(values.publishedAt) : values.publishedAt,
        pages: { create: pageData(values.pages) },
      },
      select: { id: true, number: true, title: true, accessTier: true, isPublished: true },
    }).then((chapter) => ({ ...chapter, number: chapter.number.toString() }));
  } catch (error) {
    mapWriteError(error, 'chapter');
  }
}

export async function updateChapter(chapterId, values) {
  const { pages, number, publishedAt, ...fields } = values;
  try {
    const chapter = await getPrisma().chapter.update({
      where: { id: chapterId },
      data: {
        ...fields,
        ...(number !== undefined ? { number: Number(number) } : {}),
        ...(publishedAt !== undefined ? { publishedAt: publishedAt ? new Date(publishedAt) : null } : {}),
        ...(pages !== undefined ? { pages: { deleteMany: {}, create: pageData(pages) } } : {}),
      },
      select: { id: true, number: true, title: true, accessTier: true, isPublished: true, updatedAt: true },
    });
    return { ...chapter, number: chapter.number.toString() };
  } catch (error) {
    if (error?.code === 'P2025') throw new AppError(404, 'CHAPTER_NOT_FOUND', 'Chapter was not found.');
    mapWriteError(error, 'chapter');
  }
}

export async function setChapterPublished(chapterId, isPublished) {
  const chapter = await getPrisma().chapter.findUnique({
    where: { id: chapterId },
    select: { id: true, publishedAt: true, _count: { select: { pages: true } }, series: { select: { isPublished: true } } },
  });
  if (!chapter) throw new AppError(404, 'CHAPTER_NOT_FOUND', 'Chapter was not found.');

  if (isPublished && !chapter.series.isPublished) {
    throw new AppError(409, 'SERIES_NOT_PUBLISHED', 'Publish the series before publishing its chapters.');
  }
  if (isPublished && chapter._count.pages === 0) {
    throw new AppError(409, 'CHAPTER_HAS_NO_PAGES', 'Add at least one page before publishing this chapter.');
  }

  const updated = await getPrisma().chapter.update({
    where: { id: chapterId },
    data: {
      isPublished,
      ...(isPublished && !chapter.publishedAt ? { publishedAt: new Date() } : {}),
    },
    select: { id: true, number: true, title: true, accessTier: true, isPublished: true, publishedAt: true },
  });
  return { ...updated, number: updated.number.toString() };
}
