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

The API authentication endpoints are:

- `POST /api/auth/register` — create an account and sign in.
- `POST /api/auth/login` — sign in with email and password.
- `POST /api/auth/logout` — revoke the current session.
- `GET /api/auth/me` — return the signed-in account.

Successful registration and login set an HTTP-only cookie containing an HS256-signed JWT. Browser clients must send requests with credentials enabled. Tokens have an expiry and are checked against a hashed session record in Neon, so logout revokes them immediately. Passwords are hashed, registration/login requests are rate limited, and the signing secret must be configured as `JWT_SECRET` (at least 32 bytes). Configure the allowed frontend origin with `FRONTEND_ORIGIN`.

### 6. Premium membership

- Paid membership unlocks chapters or features marked as premium.
- Each chapter is marked `FREE` or `PREMIUM`. A visitor or a registered user without an eligible subscription can read free chapters.
- Premium access is derived from a user's subscription status and billing period; there is no trusted `isPremium` flag on the user account.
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

The initial Express API, Prisma ORM, Neon driver adapter, and email/password session authentication are in place. The payment provider is not selected yet. Choose it after deciding who supplies the content and how it is licensed. Never scrape or redistribute another site's catalogue or scans without permission.

## Backend setup

Requirements: Node.js 22.18 or newer and npm.

1. Install dependencies with `npm install`.
2. Add your Neon pooled connection string as `DATABASE_URL` in the root `.env` file. Add the direct connection as `DIRECT_URL` for Prisma migrations when available. The `.env` file is ignored by Git; do not commit database credentials.
3. Set `JWT_SECRET` to a random secret with at least 32 bytes. Do not use the example value in production.
4. Generate Prisma Client with `npm run db:generate`.
5. Start the API in development with `npm run dev`, or use `npm start` for a regular start.
6. Check `http://localhost:3000/api/health` for API status and `http://localhost:3000/api/health/database` to verify the Neon connection.

The API uses Prisma ORM with Neon's `@prisma/adapter-neon` driver adapter. Prisma Client is generated into the ignored `generated/` directory. Set `DATABASE_URL` to the Neon pooled connection string for application requests; `DIRECT_URL` is used by Prisma CLI migrations when configured. The `.env.example` file documents the expected format. The local `.env` file is ignored by Git; do not commit connection strings or `JWT_SECRET`.

To populate a development database with clearly labeled fictional catalogue entries, run `npm run db:seed:demo`. It creates demo genres, three demo series, and sample chapter records with the repository's existing local image as placeholder page art. This is intended only to preview the app; replace it with content you have permission to publish.

## Frontend setup

The React client lives in `client/` and uses Vite with Tailwind CSS.

```sh
cd client
npm install
npm run dev
```

Vite serves the client at `http://localhost:5173`. Run the backend separately from the repository root with `npm run dev`; the API defaults to `http://localhost:3000` and allows the Vite origin by default. The client uses `credentials: 'include'` for the backend's HTTP-only JWT cookie. Copy `client/.env.example` to `client/.env` to set `VITE_API_URL` if the API uses a different address.

The client connects to the Express API using `VITE_API_URL` (defaults to `http://localhost:3000`) and sends the HTTP-only JWT session cookie with requests. It restores sessions with `GET /api/auth/me`; sign-in, registration, and sign-out use the existing auth endpoints.

### Frontend features

- Responsive discovery page with series search, genre/status filters, sorting, and pagination.
- Series details, chapter listings, and a vertical image reader.
- Guest access to free chapters and a premium access screen when the API returns `PREMIUM_REQUIRED`.
- Account sign-in/registration, followed series, and saved reading progress.
- Admin publishing studio for genres and series, chapter page URL entry, and publish/unpublish controls. The backend still enforces admin access.

Payment checkout and subscription management are not implemented yet. Premium chapter access is enforced against current subscription records, but users cannot purchase a plan through this client yet. The admin chapter form accepts one public image URL per line; file upload and private signed image URLs still need to be built.

### Brand assets

Client assets live in `client/public/assets/`. The project includes an original Death Scan mark and favicon, a dark cover image credited to Mahdi Bafande on Unsplash, and the Cinzel variable font with its SIL Open Font License. See `client/public/assets/ASSET_SOURCES.md` for sources and license details.

### Database schema

The initial Prisma schema defines:

- `Series`, `Chapter`, `ChapterPage`, `Genre`, and `SeriesGenre` for the catalogue and reader.
- `User`, `AuthSession`, `Bookmark`, and `ReadingProgress` for optional registered accounts, login sessions, and cross-device reading history. Guests do not need a user record.
- `MembershipPlan`, `Subscription`, and `PaymentWebhookEvent` for paid plans and provider webhook tracking.
- `AccessTier` on each chapter to distinguish `FREE` from `PREMIUM` content.

Free access is the default. Premium access should be granted only when a registered user's subscription is `ACTIVE` or `TRIALING` and its billing period is current. The schema stores provider references and webhook event IDs, never card details. Payment processing and entitlement checks for private image storage still need to be implemented.

Use `npm run db:migrate` while developing and `npm run db:deploy` to apply checked-in migrations. If your Neon URL is pooled, use Neon's direct URL in `DIRECT_URL` for Prisma CLI migrations.

### Catalogue and chapter API

- `GET /api/series` supports `q`, `genre`, `status`, `sort`, `page`, and `limit` query parameters.
- `GET /api/genres` lists genres used by published series.
- `GET /api/series/:slug` returns published series details and genre metadata.
- `GET /api/series/:slug/chapters` returns a paginated list of published chapter metadata.
- `GET /api/chapters/:chapterId` returns reader pages for a published chapter. Free chapters are public. Premium chapters require a registered user with an `ACTIVE` or `TRIALING` subscription whose billing period is current.

The chapter endpoint checks access before returning page URLs. The current schema stores page URLs directly; production premium content should use private object storage and short-lived signed image URLs so previously issued image URLs cannot bypass later subscription checks. Admin publishing endpoints exist; private asset storage and file uploads are still to be built.

### Personal library API

All `/api/me` routes require the signed-in session cookie:

- `GET /api/me/bookmarks?page=1&limit=20` lists the user's bookmarked published series.
- `PUT /api/me/bookmarks/:seriesId` adds a bookmark; `DELETE` on the same path removes it.
- `GET /api/me/progress?page=1&limit=20` lists recent chapter progress.
- `PUT /api/me/progress/:chapterId` saves any combination of `lastPageNumber`, `scrollPercent` (0–100), and `isCompleted`.

Progress writes validate that the chapter is published and that the requested page exists. Each user has one progress record per chapter, updated idempotently.

### Admin publishing API

All `/api/admin` routes require a signed-in account with the `ADMIN` role. Promote an existing registered account from the repository root with:

```sh
npm run admin:promote -- reader@example.com
```

The admin API supports listing/creating genres and series, editing series metadata/genres, publishing or unpublishing series, creating/editing chapter metadata and page URLs, and publishing or unpublishing chapters. A chapter must contain at least one page, and its series must be published before the chapter can be published. The current implementation accepts HTTP(S) page URLs; it does not upload image files. Only add content you have permission to publish.

## Next implementation phases

1. Choose a licensed content source and image-storage provider. Do not scrape or republish another site's scans without permission.
2. Add secure image uploads/private storage and short-lived signed URLs for premium chapter pages.
3. Select a payment provider; implement checkout, verified webhooks, and subscription management.
4. Polish accessibility, performance, operational monitoring, security, and deployment.

## Current status

The project has an Express API, Prisma ORM with Neon, email/password authentication, public catalogue/chapter endpoints, bookmark/progress APIs, admin publishing endpoints, and a React/Tailwind client connected to those APIs. Premium entitlements are checked against active subscription records. Secure image storage, payment processing, and the authorized content source still need to be selected or built.
