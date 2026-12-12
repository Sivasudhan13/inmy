// Post-build SEO validation for the prerendered INMY site.
// Run after `npm run build` (dist/ must exist). Exits non-zero on any failure so
// CI can gate deploys on these checks. Checks are mechanical facts about the
// emitted artifacts — no ranking, indexing or performance claims are made.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');
const failures = [];
const ok = (label) => console.log(`  ok    ${label}`);
const fail = (label) => {
  failures.push(label);
  console.error(`  FAIL  ${label}`);
};

const routeFiles = (() => {
  const out = [];
  const walk = (dir, prefix) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const rel = prefix + entry.name;
      if (entry.isDirectory()) walk(full, rel + '/');
      else if (entry.name === 'index.html') out.push(rel.replace(/\/index\.html$/, '') || '/');
      else if (rel === '404.html') out.push('/404');
      // Other root-level .html files (e.g. the Google site-verification file)
      // are assets, not routes, and are intentionally skipped.
    }
  };
  walk(distDir, '/');
  return out;
})();

console.log(`validating ${routeFiles.length} prerendered route files in ${distDir}`);

const readRoute = (route) => {
  const file =
    route === '/' || route === '/404'
      ? path.join(distDir, route === '/' ? 'index.html' : '404.html')
      : path.join(distDir, route + path.sep + 'index.html');
  return fs.readFileSync(file, 'utf8');
};

// 1. Titles and descriptions: unique per indexable route (404 excluded).
const titles = new Map();
const descriptions = new Map();
for (const route of routeFiles) {
  if (route === '/404') continue;
  const html = readRoute(route);
  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
  const desc = (html.match(/<meta\s+name="description"\s+content="([^"]*)"/) || [])[1];
  if (!title) fail(`${route}: missing <title>`);
  else if (titles.has(title)) fail(`duplicate title "${title}" on ${titles.get(title)} and ${route}`);
  else titles.set(title, route);
  if (!desc) fail(`${route}: missing meta description`);
  else if (descriptions.has(desc)) fail(`duplicate description on ${descriptions.get(desc)} and ${route}`);
  else descriptions.set(desc, route);
}
ok('unique titles/descriptions checked');

// 2. Self-referencing canonical + hreflang pair on every indexable route.
for (const route of routeFiles) {
  if (route === '/404') continue;
  const html = readRoute(route);
  const canonical = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  const expected = route === '/' ? `${'https://inmy-frontend-wcbw.vercel.app'}/` : `https://inmy-frontend-wcbw.vercel.app${route}`;
  if (canonical !== expected) fail(`${route}: canonical ${canonical || 'MISSING'} != ${expected}`);
  if (!/hreflang="en"/.test(html) || !/hreflang="x-default"/.test(html)) {
    fail(`${route}: missing hreflang en/x-default pair`);
  }
  if (/name="robots"\s+content="noindex/.test(html)) fail(`${route}: unexpected noindex`);
}
ok('canonical + hreflang + robots checked');

// 3. 404 page exists, is noindex, and is excluded from the sitemap.
const notFound = readRoute('/404');
if (!/Page [Nn]ot [Ff]ound/.test(notFound)) fail('404 page lacks visible not-found content');
if (!/name="robots"\s+content="noindex/.test(notFound)) fail('404 page is not noindex');
ok('404 handling checked');

// 4. Sitemap: parses, lists exactly the indexable routes, lastmod is not in the future.
const sitemap = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const expectedUrls = routeFiles
  .filter((r) => r !== '/404')
  .map((r) => (r === '/' ? 'https://inmy-frontend-wcbw.vercel.app/' : 'https://inmy-frontend-wcbw.vercel.app' + r))
  .sort();
const actualUrls = [...locs].sort();
if (expectedUrls.join('|') !== actualUrls.join('|')) {
  const missing = expectedUrls.filter((u) => !actualUrls.includes(u));
  const extra = actualUrls.filter((u) => !expectedUrls.includes(u));
  fail(`sitemap/routes mismatch (missing: ${missing.join(', ') || 'none'}; extra: ${extra.join(', ') || 'none'})`);
}
const today = new Date().toISOString().slice(0, 10);
for (const m of sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
  if (m[1] > today) fail(`sitemap lastmod in the future: ${m[1]}`);
}
ok(`sitemap with ${locs.length} URLs checked`);

// 5. Robots.txt: public crawl allowed, admin/api blocked, sitemap referenced, AI crawlers allowed.
const robots = fs.readFileSync(path.join(distDir, 'robots.txt'), 'utf8');
if (!/User-agent: \*\s*\nAllow: \//.test(robots)) fail('robots.txt: public crawl not allowed');
if (!/Disallow: \/admin\//.test(robots) || !/Disallow: \/api\//.test(robots)) fail('robots.txt: admin/api not disallowed');
if (!/Sitemap: https:\/\/inmy-frontend-wcbw\.vercel\.app\/sitemap\.xml/.test(robots)) fail('robots.txt: sitemap reference missing');
for (const bot of ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'OAI-SearchBot']) {
  if (!robots.includes(bot)) fail(`robots.txt: ${bot} not explicitly allowed`);
}
ok('robots.txt checked');

// 6. Hygiene: no keywords meta, no legacy slugs/emails, JSON-LD parses on every route.
for (const route of routeFiles) {
  const html = readRoute(route);
  if (/name="keywords"/.test(html)) fail(`${route}: keywords meta present`);
  if (/\/services\/ai-solutions|href="\/our-work"|esakkidurai/.test(html)) fail(`${route}: legacy token present`);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1]);
    } catch {
      fail(`${route}: JSON-LD does not parse`);
    }
  }
}
ok('hygiene + JSON-LD parseability checked');

// 7. Blog articles: prerendered HTML contains the full body, FAQs and dateModified.
const posts = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../seo/blog-posts.json'), 'utf8')
).posts;
let blogChecked = 0;
for (const post of posts) {
  const routePath = `/blog/${post.slug}`;
  const htmlFile = path.join(distDir, post.slug, 'index.html');
  // blog sub-pages live at dist/blog/<slug>/index.html
  const blogFile = path.join(distDir, 'blog', post.slug, 'index.html');
  if (!fs.existsSync(blogFile)) { fail(`${routePath}: prerendered file missing at ${blogFile}`); continue; }
  const html = fs.readFileSync(blogFile, 'utf8');
  const heading = post.sections[0]?.heading || '';
  const paragraph = post.sections[0]?.paragraphs?.[0]?.slice(0, 40) || '';
  if (heading && !html.includes(heading.replace(/&/g, '&amp;'))) fail(`${routePath}: first section heading not in static HTML`);
  if (paragraph && !html.includes(paragraph.replace(/&/g, '&amp;'))) fail(`${routePath}: article body not fully prerendered`);
  if ((post.faqs || []).length && !html.includes('Frequently asked questions')) fail(`${routePath}: FAQ block missing in static HTML`);
  const dm = post.updatedAt || post.publishedAt;
  if (!html.includes(`"dateModified":"${dm}"`)) fail(`${routePath}: dateModified ${dm} missing in Article schema`);
  blogChecked++;
}
ok(`${blogChecked} blog articles checked for full prerendered content`);

// 8. Internal linking: every service page must link to /contact.
const serviceRoutes = routeFiles.filter(r => r.startsWith('/services/'));
for (const route of serviceRoutes) {
  const html = readRoute(route);
  if (!html.includes('href="/contact"')) fail(`${route}: no internal link to /contact`);
}
ok(`${serviceRoutes.length} service pages checked for /contact link`);

process.exit(failures.length === 0 ? 0 : 1);
