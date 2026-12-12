# Google Search Console & Analytics Setup Guide

## Status: Pending owner action
Nothing in this guide can be completed by the development team —
it requires access to the INMY Google account and Vercel project settings.

---

## Step 1 — Google Search Console property

1. Go to https://search.google.com/search-console
2. Click "Add property" → choose "URL prefix"
3. Enter: `https://inmy-frontend-wcbw.vercel.app`
4. Choose verification method: **HTML file**
   - The file `google4ee0f2b734345cc0.html` is already deployed at
     `https://inmy-frontend-wcbw.vercel.app/google4ee0f2b734345cc0.html`
   - Click Verify — it should pass immediately
5. If you get a custom domain later, add a second property for it

## Step 2 — Submit the sitemap

1. In GSC left sidebar → Sitemaps
2. Enter: `sitemap.xml`
3. Click Submit
4. Status should change to "Success" within a few minutes
5. Current sitemap has **55 URLs** across services, locations, blog, projects

## Step 3 — Request indexing for priority pages

In GSC → URL Inspection, paste each URL and click "Request Indexing":

Priority order:
1. `https://inmy-frontend-wcbw.vercel.app/`
2. `https://inmy-frontend-wcbw.vercel.app/services/mobile-app-development`
3. `https://inmy-frontend-wcbw.vercel.app/locations/tiruppur`
4. `https://inmy-frontend-wcbw.vercel.app/services/ai-development`
5. `https://inmy-frontend-wcbw.vercel.app/blog/app-development-cost-in-india`
6. `https://inmy-frontend-wcbw.vercel.app/services/startup-development`
7. `https://inmy-frontend-wcbw.vercel.app/locations/india`
8. `https://inmy-frontend-wcbw.vercel.app/blog`

GSC allows ~10 manual indexing requests per day. Do the top 8 today,
rest over the next 2 days.

## Step 4 — Google Analytics 4

1. Go to https://analytics.google.com → Create account/property
2. Choose "Web" data stream → enter the Vercel URL
3. Copy the **Measurement ID** (format: G-XXXXXXXXXX)
4. In Vercel dashboard → Project → Settings → Environment Variables
5. Add: `VITE_GA_MEASUREMENT_ID` = `G-XXXXXXXXXX`
6. Trigger a new Vercel deployment (push any small change, or use
   "Redeploy" in the Vercel dashboard)
7. Visit the site and check GA4 Realtime report — you should see 1 active user

Events already tracked automatically once the ID is set:
- `phone_cta` — when someone taps the phone number
- `email_cta` — when someone clicks the email link
- `whatsapp_cta` — when someone clicks WhatsApp
- `service_enquiry` — when someone clicks Contact from a service page
- `project_enquiry` — when someone clicks Contact from a project page
- `contact_form_submitted` — form submission success
- `contact_form_failed` — form submission with backend error

## Step 5 — Bing Webmaster Tools (optional but recommended)

1. Go to https://www.bing.com/webmasters
2. Sign in with Microsoft account
3. Click "Import from Google Search Console" — fastest option if GSC is set up
4. OR add manually: enter site URL, verify via XML file or meta tag
5. Submit sitemap: `https://inmy-frontend-wcbw.vercel.app/sitemap.xml`

## Step 6 — Weekly monitoring checklist

Run these checks every Monday:

| Check | Where |
|---|---|
| New queries appearing | GSC → Search results → Queries (sort by Impressions) |
| Pages with high impressions but low CTR | GSC → Search results → Pages (filter CTR < 2%) |
| Indexing errors | GSC → Pages → "Why pages aren't indexed" |
| Core Web Vitals | GSC → Experience → Core Web Vitals |
| Coverage issues | GSC → Pages → "Not indexed" |

## Step 7 — Custom domain (when purchased)

When a custom domain like `inmysolutions.com` is purchased:

1. Add it in Vercel: Project → Settings → Domains
2. Set `SITE_URL` environment variable in Vercel to `https://inmysolutions.com`
   (this updates every canonical, hreflang, sitemap URL and og:url automatically)
3. Redeploy (push to main or manual redeploy)
4. Add the new domain as a separate GSC property
5. Update Google Business Profile, LinkedIn, Instagram profile URLs
6. Set up a 301 redirect from the old Vercel URL to the new domain

---

## What cannot be done without credentials

- Actual indexation status (only GSC shows this)
- Real search query data and click volumes
- Core Web Vitals field data (requires real user traffic)
- Google Business Profile creation (requires the INMY Google account)
- Review solicitation (never do this for fake reviews)
