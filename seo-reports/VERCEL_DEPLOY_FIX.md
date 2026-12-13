# INMY — Vercel Deployment Fix (Required Manual Steps)

## Problem
www.inmy.dev is serving a cached old Vercel deployment (bundle: index-hBw1Rytc.js)
that has inmy-frontend-wcbw.vercel.app hardcoded as the canonical URL.

GitHub pushes are not updating the production domain. The x-vercel-cache: HIT response
confirms the domain is pinned to an old deployment.

## Why code changes cannot fix this
Vercel serves domains from a specific deployment snapshot — not "latest build".
When a domain is pinned to an old deployment, new GitHub builds go to preview URLs,
not to www.inmy.dev. Only the Vercel dashboard can reassign the domain to the latest
build.

## Steps to fix (Vercel Dashboard — takes 5 minutes)

### Step 1 — Verify GitHub Integration is active
1. Go to https://vercel.com → INMY project → Settings → Git
2. Confirm the repository github.com/Sivasudhan13/inmy is connected
3. Confirm "Production Branch" is set to: main
4. If not connected, click "Connect Git Repository" and select the repo

### Step 2 — Trigger a fresh production build
1. Go to https://vercel.com → INMY project → Deployments
2. Find the latest commit (426d826 or newer)
3. If it shows "Preview" instead of "Production", click the three-dot menu → "Promote to Production"
4. If no recent build exists, click "Redeploy" on any deployment → check "Use latest commit"

### Step 3 — Assign www.inmy.dev to the new production build
After the new build shows "Production" status (green):
1. Go to Settings → Domains
2. Confirm www.inmy.dev is listed
3. If it shows a warning, click "Refresh" or "Reassign"

### Step 4 — Set inmy.dev as the primary domain (not www)
1. In Settings → Domains, find inmy.dev (apex domain)
2. Click the three-dot menu → "Set as Primary Domain"
3. This makes: inmy.dev → serves content, www.inmy.dev → 308 → inmy.dev

### Step 5 — Add the environment variable
1. Go to Settings → Environment Variables
2. Add: VITE_SITE_URL = https://inmy.dev  (Environments: Production, Preview, Development)
3. Click Save
4. Then go to Deployments → Redeploy the latest deployment

## What the new build (commit 426d826) contains
- Bundle: index-4dKUNcPg.js (new, different from index-hBw1Rytc.js)
- VITE_SITE_URL removed from SeoManager — domain locked to manifest (inmy.dev)
- Sitemap: 55 URLs all using https://inmy.dev
- robots.txt: Sitemap: https://inmy.dev/sitemap.xml
- All canonical tags: https://inmy.dev/<path>
- Organization @id: https://inmy.dev/#organization
- seo-validate.mjs: 55 routes, 9 checks, PASSED

## Verification after fix
Run this to confirm it worked:
  node verify-canonical.mjs
Or manually check:
  curl -sI https://inmy.dev/ | grep -i "location\|status"  → should be 200 or 308 to www
  curl -s https://www.inmy.dev/ | grep canonical           → should show https://inmy.dev/
  curl -s https://www.inmy.dev/sitemap.xml | head -5       → should show https://inmy.dev/

## After deployment, in Google Search Console
1. URL Inspection → https://www.inmy.dev/ → Test Live URL
2. The "User-declared canonical" should now show https://inmy.dev/ or https://www.inmy.dev/
   (not inmy-frontend-wcbw.vercel.app and not inmysolutions.com)
3. Submit sitemap: Sitemaps → https://www.inmy.dev/sitemap.xml
4. Request Indexing on priority pages:
   - https://www.inmy.dev/
   - https://www.inmy.dev/services/mobile-app-development
   - https://www.inmy.dev/locations/tiruppur
   - https://www.inmy.dev/blog
