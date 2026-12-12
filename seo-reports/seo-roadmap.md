# INMY SEO Roadmap — content calendar, 30/60/90-day plans, measurement setup

## Content calendar (publishing cadence)

One original article per week is the sustainable rate for a team that is also shipping product. Each article: one primary intent from `keyword-map.md`, internal links to exactly one service page and one related article, an FAQ block, accurate published/updated dates, Article schema (all already supported by the blog pipeline — add posts to `frontend/seo/blog-posts.json`, build, deploy).

| Week | Working title | Primary intent |
|---|---|---|
| 1 | App development cost in India — honest ranges and what changes them | app development cost India |
| 2 | MERN stack explained for business owners | MERN stack development |
| 3 | How to integrate AI into existing software without an in-house team | AI integration |
| 4 | SaaS development: multi-tenant basics for founders | SaaS development |
| 5 | Business automation ideas for textile and trading businesses | automation + Tiruppur industry |
| 6 | Choosing between a website, a PWA and a mobile app | PWA vs app decision |
| 7 | What a software MVP should and should not include | MVP scope |
| 8 | Working with a remote development team in India | offshore development |
| 9 | AI for small business support teams | AI support automation |
| 10 | Custom software vs off-the-shelf tools | custom software decision |
| 11 | Mobile app store submission checklist | Play Store/App Store process |
| 12 | Digital transformation for small manufacturers | digital transformation |

Cadence rule: stop rather than pad. A missed week costs less than a thin article.

## 30-day plan

1. Deploy pending branch work (PR #1 content plus this pass) after approval; run `npm run seo:validate` in CI so every future deploy is gated on the artifact checks.
2. Submit `https://inmy-frontend-wcbw.vercel.app/sitemap.xml` in Google Search Console; request indexing for `/`, `/services/mobile-app-development`, `/locations/tiruppur`, `/locations/india`, `/blog`.
3. Add GA4 (`VITE_GA_MEASUREMENT_ID`) and/or GTM (`VITE_GTM_ID`) env vars in Vercel; verify `contact_form_submitted`, `whatsapp_cta`, `phone_cta`, `email_cta`, `service_enquiry`, `project_enquiry` events arrive. Add Bing Webmaster Tools via meta tag or the GSC import.
4. Owner supplies verified data for the six named projects (overview, problem, solution, features, technologies, status, screenshots) → build their project pages from the same JSON pipeline.
5. Confirm the incorporation date against the Udyam certificate; correct the single remaining schema/date claim if needed.
6. Commission a branded 1200×630 og-image to replace the interim founder photo.
7. Run Lighthouse mobile (or PageSpeed Insights) on `/`, a service page and a blog article; record LCP/INP/CLS baselines. No scores are claimed until this runs.

## 60-day plan

1. Publish weeks 1–4 of the calendar; watch GSC queries for emerging phrasings (Tanglish included) and fold real phrasings into page copy, not meta keywords.
2. Google Business Profile: create/verify with the real Tiruppur address and Udyam details; keep NAP identical to the site footer and schema. No review solicitation schemes.
3. Acquire the first genuine references: LinkedIn company page updates linking new articles; local directories with real business data only; a write-up of an actual INMY build on the company blog cross-posted to relevant developer communities.
4. Add `Course` schema enrichment only if academy program details (schedule, mode, syllabus URLs) are confirmed real.
5. Re-run `seo:validate` plus a manual link check across prerendered HTML (script already asserts sitemap↔files parity).

## 90-day plan

1. Review GSC: pages with impressions but low CTR → rewrite titles/descriptions in the manifest; queries ranking 8–20 → deepen the matching page's content section.
2. Decide hreflang/Tamil rollout only if a genuine Tamil content budget exists (translate the four highest-value service pages, not everything); until then the honest English-only `availableLanguage` stays.
3. Custom domain migration (if purchased): set `SITE_URL`/`VITE_SITE_URL`, redeploy, resubmit sitemap, update GBP/social profiles to the new domain in one coordinated change.
4. Turn IntentMesh keywords from `verified:false` seed rows into measured rows by exporting real Google Keyword Planner volumes and GSC query data through the admin panel — estimates stay visually separated from verified data.
5. Quarterly content audit: prune or merge any article that earned zero impressions after 60 days in the index.

## Measurement setup instructions

Google Search Console (owner action): add property for the domain (DNS TXT for the whole domain, or URL-prefix for the vercel.app host — the existing `google4ee0f2b734345cc0.html` verification file already deploys for URL-prefix verification); submit the sitemap; use URL Inspection → Request Indexing for the priority URLs; monitor Pages → Page indexing and Search results → Queries weekly. CWV reports appear under Experience once field data accrues.

Google Analytics 4 / GTM (config): set `VITE_GA_MEASUREMENT_ID` or `VITE_GTM_ID` in the Vercel project env; the loader activates automatically and page views plus the six lead events flow to GA. Verify with DebugView.

Bing Webmaster Tools: import from GSC, or add the site and confirm via meta tag/verification file; submit the same sitemap URL.

## Admin architecture status (Phase 13)

Implemented and protected: admin SPA over `/admin/` (robots-blocked) with backend bearer-token auth (`/api/admin/login`, `requireAdmin` middleware) guarding `/api/seo` PUT (page title/description editing), enquiries/certificates/MOUs/enrollments CRUD, analytics summary, and all IntentMesh endpoints.

Known limitation, stated honestly: prerendered HTML is generated at build time from the repo manifest and blog JSON, so admin-edited titles/descriptions affect only the post-hydration DOM until the next deploy. Publishing blog posts and route changes therefore flows through the repository (single source of truth, validated by `seo:validate`) rather than a runtime CMS. A runtime CMS that also regenerates prerendered HTML and the sitemap per edit is a deliberate non-goal until content velocity justifies it.
