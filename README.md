# Manhwa Reader

A web app for discovering and reading manhwa, with a clean catalogue and a focused, mobile-friendly reading experience. The project uses an Express.js API and Neon-hosted PostgreSQL database. The product name and visual identity can be chosen as development begins.

## Product goals

- Make it easy to discover series and continue reading.
- Present series information and chapter lists clearly.
- Provide a comfortable reader for long, vertically scrolling chapters.
- Work well on phones, tablets, and desktop screens.
- Respect creators and publishers: only host or link to content that the project has permission to distribute.

## Main parts of the app

### 1. Home and discovery

- Header with logo, navigation, search, and account actions.
- Featured series or carousel for promoted titles.
- Sections such as Latest Updates, Popular, Recently Added, and Genres.
- Series cards showing cover, title, latest chapter, and update/status where available.

### 2. Browse and search

- Catalogue grid with pagination or incremental loading.
- Search by series title, with optional filters for genre, status, and sort order.
- Genre and category pages.
- Helpful empty, loading, and error states.

### 3. Series details

- Cover image, title, alternative titles, synopsis, author/artist, genres, status, and rating if supported.
- Clear Read First Chapter / Continue Reading action.
- Chapter list with chapter number, title, and release date.
- Reading progress and bookmarks for signed-in users (or local storage for an initial prototype).

### 4. Chapter reader

- A distraction-free, vertically scrolling image reader by default.
- Previous/next chapter controls and a chapter selector.
- Reader preferences such as image fit, page spacing, and theme.
- Keyboard navigation on desktop and touch-friendly controls on mobile.
- Preserve reading progress and resume at the last position.
- Graceful handling of missing or failed chapter images.

### 5. Guest and registered users

- Visitors can browse and read content that is available to guests without registering.
- Users can optionally register and sign in to save bookmarks, reading history, progress, and preferences across devices.
- Account creation should be encouraged only when a feature needs a persistent personal library.

### 6. Premium membership

- Paid membership unlocks chapters or features marked as premium.
- The backend must verify membership and entitlement on every protected API request; hiding a button in the frontend is not access control.
- Payment processing should use a provider-hosted checkout and verified payment webhooks. The app should store a provider customer/subscription reference and entitlement status, never raw card details.
- Decide whether premium is a subscription, one-time purchase, or both before implementing billing. The payment provider is not selected yet.

## Design direction

Use a dark, editorial interface that keeps attention on the artwork. The visual style should feel modern and calm rather than crowded: generous spacing, strong cover art, readable typography, and restrained accent color for actions and status labels.

- **Catalogue:** responsive card grid; large enough covers to scan, with consistent image ratios and subtle hover/focus feedback.
- **Series page:** prominent cover and synopsis at the top, followed by a clearly grouped chapter list.
- **Reader:** near-black or neutral background, minimal chrome, images centered at a comfortable maximum width, and controls available without obscuring the artwork.
- **Responsive behavior:** compact navigation and stacked details on small screens; wider grids and expanded metadata on larger screens.
- **Accessibility:** semantic headings and buttons, keyboard-operable navigation, visible focus states, useful image alt text, and sufficient contrast.

The exact colors, typefaces, logo, and component styling should be finalized when the project name and brand are chosen.

## Does this need a backend?

**This project will use a backend.** Express provides the API, and Neon provides managed PostgreSQL storage. The backend will provide catalogue and chapter data, optional user accounts, bookmarks, reading history, progress synchronization, and premium access checks. It can also connect to an authorized content provider or storage service.

The frontend can still use sample data while screens are being prototyped. Any real account, premium entitlement, or cross-device data must be handled by the backend rather than trusted to browser storage.

### Suggested backend responsibilities

- API for series, genres, chapters, and authorized chapter image URLs.
- Neon PostgreSQL database for catalogue metadata, users, bookmarks, reading progress, and premium entitlements.
- Authentication and authorization for registered users and protected premium content.
- Payment provider integration with signed webhook verification for membership status.
- Image storage or an authorized content delivery source, ideally delivered through a CDN.
- Admin or content-management workflow to add and update series and chapters.

The initial Express API, Prisma ORM, and Neon driver adapter are in place. The authentication method and payment provider are not selected yet. Choose them after deciding who supplies the content and how it is licensed. Never scrape or redistribute another site's catalogue or scans without permission.

## Backend setup

Requirements: Node.js 22.18 or newer and npm.

1. Install dependencies with `npm install`.
2. Add your Neon pooled connection string as `DATABASE_URL` in the root `.env` file. Add the direct connection as `DIRECT_URL` for Prisma migrations when available. The `.env` file is ignored by Git; do not commit database credentials.
3. Generate Prisma Client with `npm run db:generate`.
4. Start the API in development with `npm run dev`, or use `npm start` for a regular start.
5. Check `http://localhost:3000/api/health` for API status and `http://localhost:3000/api/health/database` to verify the Neon connection.

The API uses Prisma ORM with Neon's `@prisma/adapter-neon` driver adapter. `prisma/schema.prisma` is the starting point for the data model, and Prisma Client is generated into the ignored `generated/` directory. The repository contains empty `DATABASE_URL` and `DIRECT_URL` placeholders for you to fill in. `.env.example` documents the expected format. Do not commit connection strings to the repository.

## Suggested implementation phases

1. **Define the product:** choose a name, audience, authorized content source, and first-release features.
2. **Build the frontend:** responsive home, browse/search, series details, and reader.
3. **Model the data:** add database migrations and catalogue/chapter tables.
4. **Add accounts and premium:** implement authentication, library/progress, payment checkout, verified webhooks, and server-side entitlement checks.
5. **Polish and release:** accessibility, performance, error states, security, and deployment.

## Current status

Early setup stage. Express API, Prisma ORM, and Neon's Prisma adapter are present. The Prisma schema is ready for models; frontend, data schema, authentication, billing, and content source still need to be built or selected.
