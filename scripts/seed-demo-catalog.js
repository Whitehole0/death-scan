import 'dotenv/config';
import { getPrisma, disconnectPrisma } from '../server/db.js';

const demoGenres = [
  { slug: 'demo-action', name: 'Demo Action' },
  { slug: 'demo-fantasy', name: 'Demo Fantasy' },
  { slug: 'demo-drama', name: 'Demo Drama' },
  { slug: 'demo-mystery', name: 'Demo Mystery' },
];

const demoSeries = [
  {
    slug: 'demo-ashen-crown',
    title: 'The Ashen Crown · Demo',
    altTitle: 'A Crown Forged in Cinders',
    synopsis: 'When a fallen kingdom names its quietest archivist as heir, Mira must uncover why the royal family erased an entire century from its history.',
    author: 'Death Scan Studio',
    artist: 'Demo catalogue',
    status: 'ONGOING',
    genres: ['demo-fantasy', 'demo-mystery'],
    chapters: [
      { number: 1, title: 'The Empty Throne', accessTier: 'FREE' },
      { number: 2, title: 'A Name in the Ashes', accessTier: 'FREE' },
      { number: 3, title: 'The Sealed Wing', accessTier: 'PREMIUM' },
    ],
  },
  {
    slug: 'demo-last-reaper',
    title: 'The Last Reaper · Demo',
    altTitle: 'After the Final Bell',
    synopsis: 'A retired guide of lost souls is pulled back into service when the dead begin returning with memories of lives they never lived.',
    author: 'Death Scan Studio',
    artist: 'Demo catalogue',
    status: 'ONGOING',
    genres: ['demo-action', 'demo-fantasy'],
    chapters: [
      { number: 1, title: 'One More Crossing', accessTier: 'FREE' },
      { number: 2, title: 'The Unclaimed', accessTier: 'FREE' },
      { number: 3, title: 'A Bell Below', accessTier: 'PREMIUM' },
    ],
  },
  {
    slug: 'demo-midnight-letter',
    title: 'The Midnight Letter · Demo',
    altTitle: null,
    synopsis: 'Every midnight, a letter appears in the locked postbox outside an abandoned station. The newest one is addressed to its only visitor.',
    author: 'Death Scan Studio',
    artist: 'Demo catalogue',
    status: 'COMPLETED',
    genres: ['demo-drama', 'demo-mystery'],
    chapters: [
      { number: 1, title: 'Platform Zero', accessTier: 'FREE' },
      { number: 2, title: 'The Handwriting', accessTier: 'FREE' },
      { number: 3, title: 'Return Address', accessTier: 'FREE' },
    ],
  },
];

const demoImage = '/assets/images/death-scan-cover.jpg';

async function seedDemoCatalog() {
  const prisma = getPrisma();
  const genres = new Map();
  for (const genre of demoGenres) {
    const saved = await prisma.genre.upsert({ where: { slug: genre.slug }, create: genre, update: { name: genre.name } });
    genres.set(saved.slug, saved.id);
  }

  for (const values of demoSeries) {
    const { chapters, genres: seriesGenres, ...fields } = values;
    const genreConnections = seriesGenres.map((slug) => ({ genre: { connect: { id: genres.get(slug) } } }));
    const series = await prisma.series.upsert({
      where: { slug: fields.slug },
      create: {
        ...fields,
        coverUrl: demoImage,
        isPublished: true,
        genres: { create: genreConnections },
      },
      update: {
        ...fields,
        coverUrl: demoImage,
        isPublished: true,
        genres: { deleteMany: {}, create: genreConnections },
      },
      select: { id: true, slug: true, title: true },
    });

    for (const chapterValues of chapters) {
      const number = Number(chapterValues.number);
      await prisma.chapter.upsert({
        where: { seriesId_number: { seriesId: series.id, number } },
        create: {
          seriesId: series.id,
          ...chapterValues,
          publishedAt: new Date(),
          isPublished: true,
          pages: {
            create: [1, 2, 3].map((pageNumber) => ({
              pageNumber,
              imageUrl: demoImage,
              altText: `Demo placeholder page ${pageNumber} for ${series.title}, chapter ${number}`,
            })),
          },
        },
        update: { title: chapterValues.title, accessTier: chapterValues.accessTier, isPublished: true },
      });
    }
    console.log(`Seeded ${series.slug}`);
  }
}

try {
  await seedDemoCatalog();
  console.log('Demo catalogue is ready. Replace its placeholder pages with content you have permission to publish.');
} catch (error) {
  console.error('Could not seed the demo catalogue:', error.message);
  process.exitCode = 1;
} finally {
  await disconnectPrisma();
}
