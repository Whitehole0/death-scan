import { getPrisma } from '../db.js';
import { AppError } from '../utils/app-error.js';

async function hasCurrentPremiumSubscription(userId) {
  if (!userId) return false;

  const now = new Date();
  const subscription = await getPrisma().subscription.findFirst({
    where: {
      userId,
      status: { in: ['ACTIVE', 'TRIALING'] },
      currentPeriodStart: { lte: now },
      currentPeriodEnd: { gt: now },
    },
    select: { id: true },
  });

  return Boolean(subscription);
}

export async function getChapterContent(chapterId, userId) {
  const chapter = await getPrisma().chapter.findFirst({
    where: { id: chapterId, isPublished: true, series: { isPublished: true } },
    select: {
      id: true,
      seriesId: true,
      number: true,
      title: true,
      accessTier: true,
      publishedAt: true,
      series: { select: { slug: true, title: true } },
    },
  });

  if (!chapter) throw new AppError(404, 'CHAPTER_NOT_FOUND', 'Chapter was not found.');

  if (chapter.accessTier === 'PREMIUM' && !(await hasCurrentPremiumSubscription(userId))) {
    throw new AppError(403, 'PREMIUM_REQUIRED', 'An active premium membership is required to read this chapter.', {
      loginRequired: !userId,
    });
  }

  const [content, previous, next] = await Promise.all([
    getPrisma().chapter.findUnique({
      where: { id: chapter.id },
      select: {
        pages: {
          orderBy: { pageNumber: 'asc' },
          select: { pageNumber: true, imageUrl: true, altText: true },
        },
      },
    }),
    getPrisma().chapter.findFirst({
      where: { seriesId: chapter.seriesId, isPublished: true, number: { lt: chapter.number } },
      orderBy: { number: 'desc' },
      select: { id: true, number: true, title: true },
    }),
    getPrisma().chapter.findFirst({
      where: { seriesId: chapter.seriesId, isPublished: true, number: { gt: chapter.number } },
      orderBy: { number: 'asc' },
      select: { id: true, number: true, title: true },
    }),
  ]);

  return {
    id: chapter.id,
    number: chapter.number.toString(),
    title: chapter.title,
    accessTier: chapter.accessTier,
    publishedAt: chapter.publishedAt,
    series: chapter.series,
    pages: content.pages,
    navigation: {
      previous: previous ? { ...previous, number: previous.number.toString() } : null,
      next: next ? { ...next, number: next.number.toString() } : null,
    },
  };
}
