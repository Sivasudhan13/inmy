# INMY — Deployment & Build Guide

## Production URL
https://inmy-frontend-wcbw.vercel.app

## Repository
https://github.com/Sivasudhan13/inmy

## How the build works

Every push to `main` triggers Vercel automatically.

The root `vercel.json` tells Vercel:
- **Build command:** `npm run build:frontend`
- **Output directory:** `frontend/dist`
- **Install command:** `npm install`

`npm run build:frontend` does three things in sequence:
1. TypeScript check (`tsc -b frontend/tsconfig.json`)
2. Vite bundle (`vite build frontend`) → emits JS/CSS assets into `frontend/dist/assets/`
3. Prerender step (`node frontend/scripts/prerender.mjs`) → writes one `index.html`
   per route with unique title, canonical, hreflang, OG tags, JSON-LD and static body,
   plus `sitemap.xml`, `robots.txt` and `404.html`

## Running locally

```bash
# Install from repo root
npm install

# Build and validate
npm run build:frontend       # build only
npm run seo:validate         # validate the last build
npm run build:frontend:seo   # build + validate in one step

# Dev server (hot reload, no prerender)
cd frontend && npm run dev
```

## Environment variables

Set these in Vercel → Project → Settings → Environment Variables:

| Variable | Purpose | Required |
|---|---|---|
| `VITE_API_BASE_URL` | Backend API base URL | No (defaults to relative /api) |
| `SITE_URL` | Override canonical domain (custom domain migration) | No |
| `VITE_SITE_URL` | Same as above, runtime version | No |
| `VITE_GA_MEASUREMENT_ID` | Google Analytics 4 Measurement ID | No (analytics inactive until set) |
| `VITE_GTM_ID` | Google Tag Manager container ID | No (alternative to GA direct) |

None of these are required for the build to succeed. Analytics is simply inactive
until the ID is provided.

## Adding a blog article

1. Open `frontend/seo/blog-posts.json`
2. Add a new object to the `posts` array following the existing structure:
   - `slug` (URL-friendly, lowercase, hyphens)
   - `title`, `description`, `category`, `tags`
   - `publishedAt`, `updatedAt` (YYYY-MM-DD)
   - `sections` array: each has `heading` and `paragraphs` array
   - `faqs` array: each has `q` and `a`
3. Commit and push to `main`
4. Vercel builds automatically — the new article gets its own prerendered
   HTML page, sitemap entry, Article schema and FAQ block

## Adding a service page

1. Add the route to `frontend/seo/route-manifest.json` with `schema: "service"`
2. Add the config to `SERVICE_CONFIGS` in `frontend/src/pages/services/ServiceSubPage.tsx`
3. Add the route to `App.tsx` if it needs its own component; otherwise the
   generic `ServiceSubPage` handles it via the slug
4. Add backend SEO defaults and sitemap priority to `backend/index.mjs`
5. Commit, push, Vercel builds

## Validating before push

```bash
npm run build:frontend:seo
```

This runs the full build then checks:
- Unique titles and descriptions across all 55+ routes
- Self-referencing canonical + hreflang on every indexable page
- 404 page exists and is noindex
- Sitemap URLs match prerendered files exactly
- robots.txt allows public crawl, disallows /admin/ and /api/, allows AI crawlers
- No keywords meta, no legacy slug tokens, all JSON-LD parses
- Every blog article has full body, FAQ block and dateModified in static HTML
- Every service page links to /contact

## Custom domain migration

When the domain is ready:
1. Add it in Vercel: Project → Settings → Domains
2. Set `SITE_URL=https://yourdomain.com` in Vercel env vars
3. Redeploy — every canonical, sitemap URL, hreflang and og:url updates automatically
4. Update GSC, Google Business Profile, social profiles

## Branch strategy

| Branch | Purpose |
|---|---|
| `main` | Production — every push deploys to Vercel |
| `seo/*` | SEO feature branches — merged to main via PR |

Always run `npm run build:frontend:seo` before merging to main.
