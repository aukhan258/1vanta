# 1vanto

A responsive Next.js frontend with a public marketing website and an authenticated
admin workspace, built with Redux Toolkit and SweetAlert2. All workspace accounts
use the same user model and Redux slice. The returned `role` object (`id`, `name`)
determines role-based functionality in the shared UI.

## Authentication

The UI has sign-in, administrator registration, and password recovery pages.
Registration never accepts an owner role; owners are provisioned by the
workspace team. There are no demo accounts or browser-stored passwords.

Connect the Laravel API by setting `NEXT_PUBLIC_LARAVEL_API_URL`. The frontend
expects these endpoints:

### Environment configuration

- `.env.development.local` configures the local Laravel API for `npm run dev`.
- `.env.live` configures the live Laravel API for `npm run dev.live`.
- `.env.production` configures the live Laravel API for production builds.
- `npm run dev.live` loads only `NEXT_PUBLIC_LARAVEL_API_URL` from `.env.live`
  before starting Next.js. The regular `npm run dev` stays on the local API.
- `NEXT_PUBLIC_LARAVEL_API_URL` is public and is embedded at build time. Do not
  put API tokens, passwords, or other secrets in this variable or in the
  committed `.env.live` and `.env.production` files.
- Set the same production URL in the hosting provider's build environment when
  building/deploying there. Rebuild after changing it.

The local environment file is ignored by Git. The live and production files
contain only the public Laravel API base URL.

- `POST /api/login` — return an authenticated user with `id`, `firstName`,
  `lastName`, `email`, and `role: { id, name }` (`owner`, `admin`, or
  `team_member`).
- `POST /api/register` — create an administrator from `firstName`, `lastName`,
  `email`, and `password`; the server must assign and return
  `role: { id, name: "admin" }`.
- `POST /api/forgot-password` — request password reset instructions.
- `GET /api/user` — return the authenticated user.
- `POST /api/logout` — end the authenticated session.
- `GET /api/users` — return users with `id`, `firstName`, `lastName`, `email`,
  `role: { id, name }`, and optionally `createdAt`.

Auth requests use credentialed cookies. Configure Laravel's session, CORS, and
CSRF protections for the frontend origin, and enforce every role and permission
on the server. Without the Laravel API configured, auth submissions report
that the service is unavailable rather than creating fake accounts.

Team management is coming soon.

## Public website

The public marketing pages are `/`, `/features`, `/pricing`, `/about`, `/contact`,
`/faq`, `/privacy-policy`, `/terms-and-conditions`, and `/cookie-policy`. The root
route serves the marketing homepage. Customer websites are served directly by
Laravel; production customer domains must route to Laravel's `public` document
root with the original `Host` header preserved. Login, registration, password
recovery, and workspace routes remain separate from the marketing layout.

Plan prices and limits are marked as pending confirmation. The contact form is a
non-submitting UI preview until a backend endpoint is available. Legal pages are
draft placeholders and must be replaced with approved, reviewed copy before launch.

## Websites

The website directory uses `GET /api/websites` and `POST /api/websites`.
Website creation sends `name`, `url`, `category`, and an optional description.
Laravel creates Home, About Us, Contact Us, Privacy Policy, Cookie Policy, and
Terms and Conditions pages with category-based starter copy. Home, About Us,
and Contact Us are published; the legal pages remain drafts for review.
Local `.localhost` preview hosts route requests to the Next.js preview renderer.
Production customer domains do not pass through this renderer and must resolve
to Laravel, which serves published pages and blog posts as HTML.
Draft legal pages are intentionally unavailable to public visitors until they
are reviewed and published.

Each website has a Media library at `/websites/{id}/media`. It lists uploaded
images, supports editing each image's title, alt text, and description, copying
its public URL, and lets authorized users upload or delete images. The Laravel
API stores JPEG, PNG, WebP, and GIF files (up to 10 MB) on its `public`
filesystem disk and stores website-scoped metadata in `website_media`. Run
`php artisan migrate` and `php artisan storage:link` in the Laravel project
before using the library. Website admins can manage media; assigned team
members need `media:manage` or `pages:edit`.

New websites have a backend-tracked 10-minute creation status, returned by
`GET /api/websites/{id}/creation-status`. The directory displays the countdown
and updates the website to Ready when the countdown expires. Apply the Laravel
migration before using these fields and endpoint. In local development, temporary
`.localhost` URLs use the Next.js preview renderer over HTTP. In production,
Laravel assigns each site a path-based preview URL at
`{Laravel API host}/preview/{websiteId}` and renders the published site from the
Laravel VPS. The VPS web server must route `/preview/*` requests to Laravel's
`public` document root; wildcard DNS is not required.

## Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Checks

```bash
npm run lint
npm run build
```
