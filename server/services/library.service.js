import { getPrisma } from '../db.js';
import { AppError } from '../utils/app-error.js';

export async function listBookmarks(userId, query) {
  const where = { userId, series: { isPublished: true } };
  const skip = (query.page - 1) * query.limit;
  const [bookmarks, total] = await Promise.all([
    getPrisma().bookmark.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: query.limit,
      select: {
        createdAt: true,
        series: {
          select: {
            id: true,
            slug: true,
            title: true,
            coverUrl: true,
            status: true,
          },
        },
      },
    }),
    getPrisma().bookmark.count({ where }),
  ]);

  return {
    data: bookmarks.map(({ series, createdAt }) => ({ ...series, bookmarkedAt: createdAt })),
    pagination: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) },
  };
}

export async function addBookmark(userId, seriesId) {
  const series = await getPrisma().series.findFirst({
    where: { id: seriesId, isPublished: true },
    select: { id: true },
  });
  if (!series) throw new AppError(404, 'SERIES_NOT_FOUND', 'Series was not found.');

  await getPrisma().bookmark.upsert({
    where: { userId_seriesId: { userId, seriesId } },
    create: { userId, seriesId },
    update: {},
  });
}

export async function removeBookmark(userId, seriesId) {
  await getPrisma().bookmark.deleteMany({ where: { userId, seriesId } });
}

export async function listReadingProgress(userId, query) {
  const where = { userId, chapter: { isPublished: true, series: { isPublished: true } } };
  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    getPrisma().readingProgress.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      skip,
      take: query.limit,
      select: {
        lastPageNumber: true,
        scrollPercent: true,
        isCompleted: true,
        updatedAt: true,
        chapter: {
          select: {
            id: true,
            number: true,
            title: true,
            accessTier: true,
            series: { select: { id: true, slug: true, title: true, coverUrl: true } },
          },
        },
      },
    }),
    getPrisma().readingProgress.count({ where }),
  ]);

  return {
    data: items.map((item) => ({
      ...item,
      scrollPercent: item.scrollPercent?.toNumber() ?? null,
      chapter: { ...item.chapter, number: item.chapter.number.toString() },
    })),
    pagination: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) },
  };
}

export async function saveReadingProgress(userId, chapterId, values) {
  const chapter = await getPrisma().chapter.findFirst({
    where: { id: chapterId, isPublished: true, series: { isPublished: true } },
    select: { id: true, _count: { select: { pages: true } } },
  });
  if (!chapter) throw new AppError(404, 'CHAPTER_NOT_FOUND', 'Chapter was not found.');

  if (values.lastPageNumber && values.lastPageNumber > chapter._count.pages) {
    throw new AppError(400, 'INVALID_PAGE_NUMBER', 'The page number is outside this chapter.');
  }

  const data = {
    ...(values.lastPageNumber !== undefined ? { lastPageNumber: values.lastPageNumber } : {}),
    ...(values.scrollPercent !== undefined ? { scrollPercent: values.scrollPercent } : {}),
    ...(values.isCompleted !== undefined ? { isCompleted: values.isCompleted } : {}),
  };

  const progress = await getPrisma().readingProgress.upsert({
    where: { userId_chapterId: { userId, chapterId } },
    create: { userId, chapterId, ...data },
    update: data,
    select: {
      lastPageNumber: true,
      scrollPercent: true,
      isCompleted: true,
      updatedAt: true,
    },
  });

  return {
    ...progress,
    scrollPercent: progress.scrollPercent?.toNumber() ?? null,
  };
}
