# INMY Solutions — Phase 1 Technical SEO Audit

Audit date: repository state at commit `cef3e74` ("feat: INMY IntentMesh — Search Intelligence Engine"), plus live checks against https://inmy-frontend-wcbw.vercel.app/ performed during this audit.

Scope: full source tree (`frontend/`, `backend/`, `admin/`, `src/`, `dist/`, deploy configs) and the production domain. Every sitemap URL was fetched or code-traced. No results below are fabricated; each finding carries evidence and a validation procedure.

---

## 1. Platform facts (confirmed)

| Item | Finding |
|---|---|
| Frontend | React 18 + TypeScript SPA, Vite 6 build (`frontend/package.json`) |
| Routing | Client-side `react-router-dom` v6 `BrowserRouter` (`frontend/src/App.tsx`) |
| Rendering | 100% client-rendered. No SSR/SSG. Vercel rewrite `/(.*) -> /index.html` (`frontend/vercel.json`) |
| SEO runtime | `frontend/src/components/SeoManager.tsx` mutates `<title>`, meta, canonical, hreflang and injects per-route JSON-LD **after** React mounts; metadata source fetched from backend `/api/seo` |
| Crawlers without JS | Served a single hand-written static homepage fallback embedded in `frontend/index.html` |
| Backend | Express (`backend/index.mjs`) on Render (`inmy.onrender.com`); serves `/robots.txt`, `/sitemap.xml`, `/api/*`; also contains an unused SSR-ish HTML-serving path and the IntentMesh seed data |
| Admin | Separate Vite SPA (`admin/`), blocked in robots.txt |
| Live domains | Vercel (canonical site) and Render (API host; its robots.txt returns `Disallow: /`, correctly blocking duplicate-content crawling) |

## 2. Route inventory

Indexable routes declared in `App.tsx`:

- `/` (section-based homepage)
- `/about`, `/services`, `/services/mobile-app-development`, `/services/:slug` (configured slugs: android, ios, web, software, ai, business-automation, ecommerce, react-native-development, api-integration, saas-development)
- `/locations/:city` (tiruppur, coimbatore, erode, chennai), `/industries`, `/innovation`, `/our-work`
- `/academy`, `/academy/:track` (mern-stack, full-stack, internship), `/career-support`, `/careers`, `/contact`
- `/city` (standalone CityPage — not in sitemap, not linked from the static fallback), `/careers`
- Catch-all `*` -> NotFoundPage

Sitemap (served by backend) contains 25 URLs. Confirmed omissions: `/services/react-native-development`, `/services/api-integration`, `/services/saas-development` — all three exist in `SeoManager` route metadata, in `ServiceSubPage` configs, and in the homepage OfferCatalog schema, but are absent from the sitemap and from the static fallback's internal links.

---

## 3. Findings

Severity legend: **C** critical, **H** high, **M** medium, **L** low.

### F-01 (C) — Every URL serves the homepage's title, canonical, and body content in the initial HTML

Evidence: Vercel serves the same `frontend/index.html` for all paths. Live fetch of `https://inmy-frontend-wcbw.vercel.app/services/react-native-development` returns the homepage title ("INMY Solutions | Mobile App Development, AI & Software Company in Tamil Nadu"), the homepage static fallback markup, and `<link rel="canonical" href="https://inmy-frontend-wcbw.vercel.app/">` from the shared shell. Same result for `/og-image.png` (see F-04), proving the SPA fallback rewrite applies to every non-file path.

Consequence: for any crawler or platform that does not execute JS (Bing's basic crawler, most social/AI fetchers, SEO validators), all 25+ URLs are duplicates of the homepage canonicalized to `/`. Even for Google, which renders JS and applies `SeoManager`'s per-route title/canonical, indexing of subpages depends entirely on the render queue and is slow and unreliable. Service, location, and academy pages will not reliably earn their own snippets or rankings.

Fix: build-time prerendering of every declared route to its own static HTML (unique title, meta description, canonical, JSON-LD, and real per-page body markup), keeping the SPA hydrated for interactivity. Options in order of fit: `vite-plugin-prerender`/react-snap style prerender in the Vite pipeline; or migration of content routes to a static-site layer. Remove the single hardcoded homepage fallback once per-route HTML exists.

Validation: `curl -s <url> | grep -i canonical/title/h1` per route must show route-specific values; Rich Results Test per URL; after deployment, GSC URL Inspection on 3+ deep routes showing "Crawled as/Indexed" content matching the route.

### F-02 (C) — Cross-URL canonical collision and duplicate static content

Evidence: same shared shell as F-01; static fallback body (hero, services grid, about, FAQ) is byte-identical across URLs. `SeoManager` corrects canonical only after hydration.

Consequence: perceived duplicate/doorway-like content across service/location URLs for non-JS crawlers; inconsistent signals between HTML and rendered DOM.

Fix: covered by F-01's per-route prerender; additionally ensure the static fallback content per route reflects that route (or at minimum is removed in favor of real prerendered markup).

Validation: spot-fetch 5 deep routes and diff titles/H1s; all must differ.

### F-03 (H) — Soft 404s: unknown paths return HTTP 200 homepage HTML

Evidence: `frontend/vercel.json` rewrite sends all unknown paths to `/index.html`; the SPA's NotFoundPage renders only client-side, with HTTP 200. Confirmed pattern via `/og-image.png` returning the SPA HTML with status 200.

Consequence: crawl-budget waste and "crawled – not indexed" noise; any typo or stale external link becomes an indexable duplicate of the homepage shell.

Fix: prerender a real `/404.html` and configure Vercel to serve it (or a function returning 404) for unknown paths; make `/services/:slug` and `/locations/:city` render NotFound for slugs absent from their config maps instead of a generic page.

Validation: `curl -o /dev/null -w "%{http_code}" <bad-url>` returns 404; GSC Page Indexing report shows soft-404 count of zero after recrawl.

### F-04 (H) — `og:image` points to a file that does not exist; fallback serves HTML for it

Evidence: `frontend/index.html` references `https://inmy-frontend-wcbw.vercel.app/og-image.png` (1200x630 declared); `frontend/public/` contains only favicon.svg, founder jpg, icons.svg, manifest, robots.txt, sitemap.xml, verification file — no og-image. Live fetch of the URL returns the SPA HTML (200), not an image.

Consequence: broken social and messaging previews everywhere the URL is shared (WhatsApp, LinkedIn, X); declared `og:image:width/height` are currently misleading.

Fix: add a real 1200x630 og-image asset to `frontend/public/`, or reference an existing hosted image; keep dimension claims accurate.

Validation: fetch returns `image/*` content-type; WhatsApp link debugger / Facebook Sharing Debugger renders the card.

### F-05 (M) — Sitemap `lastmod` regenerated as "today" on every request

Evidence: the backend sitemap generator (`backend/index.mjs`, `buildSitemapXml`) stamped `<lastmod>` with the request-time date, so every fetch produced a fresh date regardless of whether content changed. The dates themselves were valid (audit-day checks confirmed the server clock is December 2026); the defect is that an always-changing lastmod carries no signal, and crawlers learn to ignore it.

Fix: emit lastmod from a stable deploy/build timestamp — a server-start date for the backend-generated sitemap, and the build date for the statically generated sitemap (see remediation log).

Validation: fetch the sitemap twice days apart with no content change; lastmod must not change until a new deploy or content edit lands.

### F-06 (H) — Sitemap omits three live service URLs; `/city` route is an unsitemap'd, unlinked page

Evidence: route/config comparison in section 2; `/services/react-native-development`, `/services/api-integration`, `/services/saas-development` missing from sitemap URL list and from the static fallback's internal links; `/city` route exists in `App.tsx` but appears in no sitemap or nav.

Fix: derive the sitemap and the crawler-visible internal-link set from one route manifest (single source of truth consumed by backend sitemap, frontend nav/footer, and prerender step). Decide whether `/city` is a real page; if experimental, exclude it and consider removing the route.

Validation: sitemap URL count equals manifest count; every manifest URL appears in the rendered footer/sitemap; no orphan routes in `App.tsx`.

### F-07 (L) — Owner confirmation needed for the incorporation date used in schema and content

Evidence: FAQPage schema, the static fallback and About content state founding/incorporation on 3 December 2026 by Sivasudhan E, with `foundingDate` "2026-12-03" in the Organization node. The audit-day clock check confirmed the current date is December 2026, so these are not future dates and the claims are internally consistent; they were retained. They originate from site copy, not from a document the auditor could verify.

Fix: confirm the exact incorporation date against the Udyam certificate; correct every occurrence if it differs.

Validation: repo-wide grep for "2026" and "December 202" remains justified after confirmation.

### F-08 (H) — International architecture (hreflang, Tamil/Hindi pages) does not exist yet

Evidence: `SeoManager` only writes a self-referencing canonical plus `x-default` for English; comments state Tamil pages "when implemented". No `/ta/` or `/hi/` routes, no language selector component, no localized content anywhere in the tree.

Fix (Phase 5): implement real Tamil (and Hindi only when justified) content at separate URLs with reciprocal hreflang (en, ta, x-default) emitted in the prerendered HTML — hreflang in post-hydration JS is not reliably consumed. Do not ship empty translated shells.

Validation: hreflang link tags present in static HTML of every language version; reciprocal pairs verified by script; each language version carries genuinely localized content.

### F-09 (M) — Structured data quality issues

Evidence (`frontend/index.html` + `SeoManager.tsx`):

- `LocalBusiness` merged into `Organization` with contact/address data — acceptable but `availableLanguage` claims English, Tamil, Hindi while the site serves English only; trim until real language versions exist.
- OfferCatalog lists services whose pages are not in the sitemap (ties to F-06) — ensure every schema `url` resolves in the sitemap.
- FAQPage on the homepage duplicates the static FAQ text — fine once per-route prerender exists, but FAQ schema must only mark up visible on-page FAQ text.
- `WebSite.potentialAction` SearchAction targets `/?q={search_term_string}` — there is no site search implementing `?q=`; remove or implement.
- Geo region meta tags (`geo.region`, `geo.placename`) are legacy and ignored by major engines; harmless but removable.

Validation: Rich Results Test per template type; Schema.org validator zero errors; manual check that every schema claim (language, url, dates) matches reality.

### F-10 (M) — Meta keywords stuffing, including Tanglish variants

Evidence: `frontend/index.html` and every route entry in `SeoManager`/backend SEO defaults carry long `keywords` meta values (e.g. "en business ku mobile app venum, app create panna company" on the homepage).

Consequence: keywords meta is ignored by Google but the stuffing pattern reads as spam to other engines and adds payload; Tanglish variants are fine as content/query research data, not as meta tags.

Fix: delete the keywords meta from all templates and route configs (keep the phrases in the IntentMesh keyword database where they belong).

Validation: grep for `name="keywords"` returns nothing in built HTML.

### F-11 (M) — Performance risk from heavy animation/3D stack (Core Web Vitals unverified)

Evidence: dependencies include three.js + @react-three/fiber + drei, gsap, framer-motion, lenis; manualChunks split vendors (`three-vendor`, `motion-vendor`) confirm large JS bundles; homepage mounts Hero/3D scenes, audio utils, a voice assistant, and a global vehicle overlay.

Consequence: likely high LCP/TBT/INP on mid-range mobile devices common in the target markets. Suspected, not measured — no Lighthouse/CrUX data was available during this audit.

Fix path: measure first (Lighthouse mobile, CrUX field data via PageSpeed Insights API once the domain accumulates traffic), then lazy-load the 3D scene below the fold/after interaction, defer non-critical scripts, and prerender content HTML so LCP text paints before JS.

Validation: Lighthouse mobile >= 90 performance on homepage and top service pages; field data collected after traffic.

### F-12 (M) — Dual metadata sources can drift

Evidence: route metadata exists in three places — `frontend/index.html` static head, `SeoManager` fallback map, and backend `/api/seo` persisted config (editable via admin `/api/seo` PUT) which overrides the frontend map when fetched. Sitemap priorities also live in backend code.

Consequence: production title/description may silently differ from repo state; sitemap and page metadata derive from different lists (already caused F-06).

Fix: single route manifest (paths, titles, descriptions, schema type, sitemap priority, hreflang variants) committed to the repo and consumed by the prerender step, sitemap generator, and admin editor.

Validation: an automated build check fails when the manifest, sitemap output, and generated HTML disagree.

### F-13 (L) — Stale `dist/` and stray top-level build artifacts

Evidence: root `dist/` contains an older build (6 KB index.html without the static fallback, no manifest/verification file); root `src/`, `index.mjs`, `render.yaml` coexist with the `frontend/` app.

Consequence: confusion about what deploys; risk of auditing/deploying stale output.

Fix: delete the stale root `dist/` and unused top-level app scaffolding, or move build output out of the repo via CI.

### F-14 (L) — robots.txt inconsistencies (informational)

Evidence: production robots.txt (backend-served) blocks `/admin/` and `/api/` — correct. The Render host's own robots.txt returns `Disallow: /` — correct for avoiding duplicate content, but it also blocks the backend-hosted HTML routes there; harmless given Vercel is canonical. `frontend/public/robots.txt` and `dist/robots.txt` are static copies that can drift from the backend-served one.

Fix: keep one generator for robots.txt (the backend or the route manifest) and stop committing divergent copies.

Validation: fetch both hosts' robots.txt after each deploy and compare against manifest intent.

### F-15 (L) — Hydration-only SEO runtime

Evidence: all SEO mutation (title/canonical/hreflang/JSON-LD) executes post-mount in `SeoManager`; nothing is present in initial HTML except the homepage shell.

Covered by F-01's prerender fix; listed separately because it also affects analytics event ordering and social scrapers on deep routes (e.g. WhatsApp preview of a service URL shows homepage card data).

### Positive findings (verified)

- GSC verification file is deployed and served with correct content (`/google4ee0f2b734345cc0.html`).
- No secrets are tracked in git (`git ls-files` shows only `.env.example` files).
- Production robots.txt/sitemap.xml resolve on the canonical domain with absolute Vercel URLs; sitemap URL set is crawlable and matches Vercel rewrites for robots/sitemap.
- Render host is crawl-blocked, preventing a duplicate-site problem.
- IntentMesh seed keywords are honestly labeled (`source: 'seed', verified: false`) — no fabricated search volumes were found in the seed data; volume fields are absent rather than invented. This satisfies the "separate actual data from AI suggestions" rule as long as the admin UI keeps displaying `verified:false` for seed rows.

---

## 4. Prioritized remediation order

1. Per-route prerendering with unique title/meta/canonical/JSON-LD/body (F-01, F-02, F-15).
2. Real 404 handling and slug guards (F-03).
3. og-image asset (F-04).
4. Correct lastmod semantics + single route manifest driving sitemap/nav/schema (F-05, F-06, F-12).
5. Owner confirmation of the incorporation date (F-07 — low risk, internally consistent).
6. Structured-data cleanup (F-09) and keywords-meta removal (F-10).
7. Performance measurement then 3D/animation deferral (F-11).
8. Housekeeping (F-13, F-14).
9. Then Phase 5 international architecture (F-08) and content phases 6–7.

## 5. Remediation log — critical fixes implemented 2026-12-12 (validated locally, not yet deployed)

Changes (all committed to the working tree):

- `frontend/seo/route-manifest.json` (new) — single source of truth for all 28 indexable routes: title, description, priority, changefreq, prerendered body content (h1, lead, bullets, internal links), schema type, location city, and site constants.
- `frontend/scripts/prerender.mjs` (new) — post-build prerender step. Emits `dist/<route>/index.html` per route with unique title, meta description, self-canonical, hreflang `en` + `x-default`, route-specific Open Graph/Twitter tags, route JSON-LD graph (Organization + BreadcrumbList + Service/Course/EducationalOrganization/ResearchOrganization/ContactPage/WebPage as applicable), and a crawlable static body. Also emits `dist/404.html` (noindex), `dist/sitemap.xml` (28 URLs, build-date lastmod), and `dist/robots.txt` from the same manifest.
- `frontend/src/components/SeoManager.tsx` — rewritten to read route metadata from the manifest (kills the duplicated metadata map), stopped emitting the keywords meta, uses the real `/founder-sivasuthan.jpg` og image without fabricated width/height claims, drops geo meta spam, and sets `noindex, follow` for `/city`. Hydration-time reconciliation with admin overrides from `/api/seo` is preserved.
- `frontend/src/utils/api.ts` — `SeoRouteMeta.keywords` made optional (keywords are no longer a page-metadata field).
- `frontend/tsconfig.json` — `resolveJsonModule` enabled for the manifest import.
- `frontend/index.html` — removed the stuffed keywords meta; og/twitter image switched to the existing founder photo asset (the declared `og-image.png` never existed and the URL returned HTML); removed the unimplemented `SearchAction` from WebSite schema; `availableLanguage` corrected to English-only until real language versions exist.
- `frontend/vercel.json` — removed the SPA catch-all rewrite (source of soft-404 homepage shells) and the robots/sitemap rewrites to Render; static prerendered files and generated sitemap/robots are now served directly; `/api` proxy kept.
- `frontend/package.json`, root `package.json` — build scripts run the prerender step after `vite build`.
- `backend/index.mjs` — added the three missing service routes (`react-native-development`, `api-integration`, `saas-development`) to SEO defaults and sitemap priorities; backend sitemap lastmod now uses a stable server-start date instead of a per-request "today".

Local validation performed (build: `npm run build:frontend`, then artifact checks):

- 28 prerendered route files written; each sampled route (`/services/web-development`, `/services/react-native-development`, `/locations/tiruppur`, `/academy/internship`, `/about`, `/contact`) has a route-specific `<title>`, self-referencing canonical, `hreflang="en"` + `x-default`, route H1 and body, and a correctly-scoped JSON-LD `Service`/`Course` node (`@id …/<path>#service`).
- `dist/404.html` exists with `noindex, follow`.
- `dist/sitemap.xml` contains 28 `<loc>` entries including the three previously missing service URLs; `dist/robots.txt` allows crawling and disallows `/admin/` and `/api/`.
- No `name="keywords"` meta remains anywhere in `dist`.
- og/twitter image tags point to the deployed `founder-sivasuthan.jpg` asset.

Additional changes (same session, second pass):

- New service page `/services/business-app-development` — full `SERVICE_CONFIGS` entry in `ServiceSubPage.tsx` (features, process, FAQs, related links), manifest route with prerendered content, `SeoManager` breadcrumb/schema entries, homepage OfferCatalog offer plus static service-grid cards for React Native, Business App, SaaS and API Integration links, backend SEO default + sitemap priority, and three seed-only IntentMesh keyword rows (k062–k064) mapped to the page.
- Initial-load performance: `frontend/vite.config.ts` `manualChunks` converted to function form so `@react-three/fiber` and `drei` ship with the lazy CityPage chunk instead of pulling the ~475 kB `three-vendor` chunk into the entry preload graph. Verified post-build: the entry HTML preloads only `index`, `react-vendor` and `motion-vendor`; `three-vendor` loads only with `/city`. React/motion vendor groupings preserved (entry chunk stayed ~278 kB / 67 kB gzip).
- Removed `frontend/public/sitemap.xml` and `frontend/public/robots.txt` — sitemap and robots are now generated solely by the prerender step from the manifest, eliminating the divergent-copy drift noted in F-14. This also supersedes the previously uncommitted local edits to `public/sitemap.xml`; every URL that edit added is present in the generated sitemap.
- Route count is now 29 (28 + business app development). Local validation rerun: route-specific title/canonical/H1 for the new page, sitemap contains 29 `<loc>` entries including `business-app-development`, `404.html` and generated `robots.txt` present, entry preload set excludes the three.js vendor chunk.


Third pass (website development + content architecture, 2026-12-12):

- Service URLs aligned with the target architecture: `/services/ai-development` and `/services/custom-software-development` are now canonical (source paths renamed repo-wide), with permanent Vercel redirects from the old `/services/ai-solutions` and `/services/software-development`. New pages `/services/digital-transformation` and `/services/startup-development` shipped with full page configs, manifest entries, OfferCatalog offers, static-grid links, backend SEO defaults/priorities and seed-only keyword rows (k065–k068).
- `/projects` replaces `/our-work` as the portfolio URL (permanent redirect added); `/projects/:slug` renders one engineering-profile page per verified portfolio category from the new single-source `frontend/seo/portfolio-categories.json` (React pages and the prerender/sitemap step read the same file), with CreativeWork schema, confidentiality notes and related-service links. `/case-studies` lists the same profiles honestly — category-level engineering, no invented client metrics.
- Blog system shipped: `frontend/seo/blog-posts.json` holds eight original articles (applied AI, startup app building, React Native vs native, automation, choosing a dev company, AI solutions, custom software for startups, mobile trends) with sections, categories, tags, author and publish dates — again the single source for React pages, prerendered HTML, Article schema and the sitemap. `/blog` provides search + category filtering, reading time and author display; `/blog/:slug` renders sections, tags, related articles and an enquiry CTA; the homepage gained a latest-articles teaser section. Sitemap now contains 51 URLs including every article and project profile.
- Location architecture extended honestly: `/locations/tamil-nadu` (statewide page), `/locations/bangalore` and `/locations/india` (explicit remote-service pages that state plainly there is no local branch) join the four city pages, with unique React configs, manifest entries and backend SEO defaults.
- Conversion tracking implemented: `frontend/src/utils/analytics.ts` injects GA4 or GTM only when `VITE_GA_MEASUREMENT_ID` / `VITE_GTM_ID` are set, and a capture-phase click tracker logs phone, email, WhatsApp, service-enquiry and project-enquiry CTAs. A new whitelisted public backend endpoint `POST /api/analytics/lead` persists capped event records (new `leadEvents` store in the backend DB layer). Contact form submissions now fire `contact_form_submitted` / `contact_form_failed`.
- Contact form upgraded: company, service-required and optional budget fields (validated), mailto payload extended accordingly, and truthful post-submit status messages — success only states what actually happened, and a backend logging failure is reported rather than hidden (the previous silent `.catch(() => {})` is gone).
- Brand/consistency: tagline set to "INMY — Technology That Moves Ideas Forward." in company data and the prerendered homepage hero; the previously split contact email was unified to `sivasudhanofficial@gmail.com` (the address the mailto/contact path actually uses) across schema, static copy and the manifest; footer nav gained Projects, Case Studies and Blog links; services data gained Digital Transformation and Startup Technology entries.
- Custom-domain readiness: `SITE_URL` (build-time) and `VITE_SITE_URL` (runtime) override every canonical, hreflang, sitemap URL and og:url without code edits; documented in `frontend/.env.example`.
- Validation rerun locally: build + prerender emit 51 route files and a 51-URL sitemap; spot-checked blog article (unique title, self-canonical, Article JSON-LD), project profile (CreativeWork), new service and location pages (unique titles/canonicals); zero stale `/our-work`, `/services/ai-solutions` or old-email references anywhere in `dist`; entry preload set unchanged (no three.js in the initial graph); no keywords meta present.

Blocked on owner input (not implemented, honestly):
- Named project pages (Antharangam, DOROTHI, In My Screen, BucketFoods, ALGLO, In My Trip): these names appear nowhere in the repository, and no verified descriptions, screenshots or outcomes exist in code. Building them now would mean fabricating client work, which this project explicitly forbids. Supply verified details per project (what it does, technologies, status, optional screenshots) and the pages can be generated from the same JSON-driven pipeline in one pass.
- GA4 / GTM / Bing Webmaster IDs: hooks are live but inert until env vars are set; no analytics or GSC verification is claimed.
- Production deployment and post-deploy URL validation remain pending (push authorization).


Not yet done / follow-ups (carried over):

- Deployment: push and let Vercel build run the new prerender step; then verify the same checks against production URLs and resubmit the sitemap in Google Search Console.
- Branded 1200x630 og-image asset to replace the interim founder photo.
- Performance measurement (Lighthouse mobile + CrUX) before any 3D/animation deferral work (F-11).
- Root-level stale `dist/` and unused scaffolding cleanup (F-13) — pending owner confirmation that nothing deploys from the repo root.
- hreflang for real Tamil/Hindi versions once localized content exists (F-08); schema `availableLanguage` must be extended only then.
- Phase 3/10/11 keyword volume verification and dashboard live-data states require GSC / Keyword Planner credentials; seed rows stay labeled `verified:false`.

## 6. Open questions blocking next phases

- True incorporation/founding date confirmation against the Udyam certificate (F-07).
- Real custom domain, if any — canonicals, sitemap, schema and future hreflang should move to it before international rollout; a *.vercel.app subdomain is a weak brand entity signal.
- GSC / Keyword Planner / Analytics credentials for Phases 3, 10 and 11 (none provided so far; all keyword rows are seed-only and honestly labeled).
- Whether /city (CityPage) should remain a product page at all — currently rendered but kept noindex; if experimental, remove the route.
- Confirmation that nothing deploys from the repository root, so the stale root dist/ and scaffolding can be deleted (F-13).
