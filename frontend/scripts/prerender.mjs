// INMY Solutions — build-time prerender step.
// Runs after `vite build`. Takes the built SPA shell (dist/index.html) and the
// route manifest (seo/route-manifest.json) and emits, per route:
//   - dist<path>/index.html with a unique title, meta description, canonical,
//     Open Graph/Twitter tags, hreflang (en + x-default) and route JSON-LD,
//     plus a crawlable static body for non-JS crawlers.
//   - dist/404.html (real not-found page, noindex).
//   - dist/sitemap.xml and dist/robots.txt generated from the same manifest.
// The React app hydrates over the static markup exactly as before.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');
const manifestPath = path.resolve(__dirname, '../seo/route-manifest.json');
const templatePath = path.join(distDir, 'index.html');

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
// SITE_URL is locked to manifest.site.url (https://inmy.dev) — the committed
// single source of truth. We no longer accept env-var overrides that could
// produce a mismatched canonical if Render/Vercel has a stale SITE_URL value.
// To migrate to a new domain, update frontend/seo/route-manifest.json directly.
const blogData = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../seo/blog-posts.json'), 'utf8')
);
const portfolioData = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../seo/portfolio-categories.json'), 'utf8')
);
const template = fs.readFileSync(templatePath, 'utf8');
const site = manifest.site;
const base = site.url.replace(/\/+$/, '');

const buildDate = new Date().toISOString().slice(0, 10);

if (!template || !template.includes('id="root"')) {
  console.error('[prerender] dist/index.html missing or has no #root container');
  process.exit(1);
}

const escAttr = (v) =>
  String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escText = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ── Head transformations ─────────────────────────────────────────────────────
function replaceOnce(html, regex, replacement) {
  if (!regex.test(html)) {
    throw new Error(`[prerender] expected pattern not found in template: ${regex}`);
  }
  return html.replace(regex, replacement);
}

function applyHead(html, { title, description, canonicalPath, noindex = false, keepGraph = false, jsonLd = null }) {
  let out = html;
  out = replaceOnce(out, /<title>[\s\S]*?<\/title>/, `<title>${escText(title)}</title>`);
  out = replaceOnce(
    out,
    /<meta\s+name="description"\s+content="[^"]*"/,
    `<meta name="description" content="${escAttr(description)}"`
  );
  const fullUrl = canonicalPath === '/' ? `${base}/` : `${base}${canonicalPath}`;
  out = replaceOnce(
    out,
    /<link rel="canonical" href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${escAttr(fullUrl)}" />\n    <link rel="alternate" hreflang="en" href="${escAttr(fullUrl)}" />\n    <link rel="alternate" hreflang="x-default" href="${escAttr(fullUrl)}" />`
  );
  out = replaceOnce(
    out,
    /<meta\s+property="og:title"\s+content="[^"]*"/,
    `<meta property="og:title" content="${escAttr(title)}"`
  );
  out = replaceOnce(
    out,
    /<meta\s+property="og:description"\s+content="[^"]*"/,
    `<meta property="og:description" content="${escAttr(description)}"`
  );
  out = replaceOnce(
    out,
    /<meta\s+property="og:url"\s+content="[^"]*"/,
    `<meta property="og:url" content="${escAttr(fullUrl)}"`
  );
  out = replaceOnce(
    out,
    /<meta\s+name="twitter:title"\s+content="[^"]*"/,
    `<meta name="twitter:title" content="${escAttr(title)}"`
  );
  out = replaceOnce(
    out,
    /<meta\s+name="twitter:description"\s+content="[^"]*"/,
    `<meta name="twitter:description" content="${escAttr(description)}"`
  );
  const robots = noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  out = replaceOnce(
    out,
    /<meta\s+name="robots"\s+content="[^"]*"/,
    `<meta name="robots" content="${robots}"`
  );
  if (!keepGraph) {
    out = out.replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
      jsonLd ? `<script type="application/ld+json">${jsonLd}</script>` : ''
    );
  }
  return out;
}

// ── JSON-LD builder ─────────────────────────────────────────────────────────
function orgNode() {
  return {
    '@type': 'Organization',
    '@id': `${base}/#organization`,
    name: site.name,
    url: `${base}/`,
    logo: { '@type': 'ImageObject', url: `${base}/favicon.svg` },
    telephone: site.phone,
    email: site.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Sugavanam Garden, Vavipalayam, Kalipalayam',
      addressLocality: 'Tiruppur',
      addressRegion: 'Tamil Nadu',
      postalCode: '641666',
      addressCountry: 'IN',
    },
    sameAs: [
      'https://www.instagram.com/inmy.solutions/',
      'https://www.linkedin.com/in/inmy-solutions-904644455',
    ],
    founder: { '@type': 'Person', name: 'Sivasudhan E' },
  };
}

function breadcrumbNode(routePath) {
  const segments = routePath.split('/').filter(Boolean);
  const items = [{ '@type': 'ListItem', position: 1, name: 'INMY Solutions', item: `${base}/` }];
  segments.forEach((seg, idx) => {
    const segPath = '/' + segments.slice(0, idx + 1).join('/');
    items.push({ '@type': 'ListItem', position: idx + 2, name: seg.replace(/-/g, ' '), item: `${base}${segPath}` });
  });
  return { '@type': 'BreadcrumbList', '@id': `${base}${routePath}#breadcrumb`, itemListElement: items };
}

function buildRouteJsonLd(routePath, meta) {
  const graph = [orgNode(), breadcrumbNode(routePath)];
  const url = routePath === '/' ? `${base}/` : `${base}${routePath}`;
  switch (meta.schema) {
    case 'article': {
      graph.push(
        {
          '@type': 'Article',
          '@id': `${url}#article`,
          headline: meta.h1 || meta.title,
          description: meta.description,
          datePublished: meta.publishedAt,
          dateModified: meta.updatedAt || meta.publishedAt,
          author: { '@type': 'Person', name: blogData.author?.name || 'Sivasudhan E' },
          publisher: { '@id': `${base}/#organization` },
          mainEntityOfPage: url,
          articleSection: meta.category,
          inLanguage: 'en',
        },
        {
          '@type': 'WebPage',
          '@id': `${url}#page`,
          url,
          name: meta.h1 || meta.title,
          description: meta.description,
          isPartOf: { '@id': `${base}/#website` },
        }
      );
      break;
    }
    case 'project': {
      graph.push(
        {
          '@type': 'CreativeWork',
          '@id': `${url}#work`,
          name: meta.h1 || meta.title,
          description: meta.description,
          creator: { '@id': `${base}/#organization` },
          url,
        },
        {
          '@type': 'WebPage',
          '@id': `${url}#page`,
          url,
          name: meta.h1 || meta.title,
          description: meta.description,
          isPartOf: { '@id': `${base}/#website` },
        }
      );
      break;
    }
    case 'service':
    case 'service-hub':
    case 'career-support':
      graph.push({
        '@type': 'Service',
        '@id': `${url}#service`,
        name: meta.h1 || site.name,
        description: meta.description,
        provider: { '@id': `${base}/#organization` },
        areaServed: [
          { '@type': 'City', name: 'Tiruppur' },
          { '@type': 'City', name: 'Coimbatore' },
          { '@type': 'City', name: 'Erode' },
          { '@type': 'City', name: 'Chennai' },
          { '@type': 'State', name: 'Tamil Nadu' },
          { '@type': 'Country', name: 'India' },
        ],
        url,
      });
      break;
    case 'location':
      graph.push({
        '@type': 'Service',
        '@id': `${url}#service`,
        name: meta.h1 || `Software Development in ${meta.city}`,
        description: meta.description,
        provider: { '@id': `${base}/#organization` },
        areaServed: { '@type': 'City', name: meta.city },
        url,
      });
      break;
    case 'academy':
      graph.push({
        '@type': 'EducationalOrganization',
        '@id': `${url}#academy`,
        name: 'INMY Academy',
        url,
        description: meta.description,
        parentOrganization: { '@id': `${base}/#organization` },
      });
      break;
    case 'course':
      graph.push({
        '@type': 'Course',
        '@id': `${url}#course`,
        name: meta.h1 || meta.title,
        description: meta.description,
        provider: { '@id': `${base}/#organization` },
        url,
        hasCourseInstance: {
          '@type': 'CourseInstance',
          courseMode: 'Online',
          location: 'Work-From-Home (Remote), Tamil Nadu, India',
        },
      });
      break;
    case 'innovation':
      graph.push({
        '@type': 'ResearchOrganization',
        '@id': `${url}#lab`,
        name: 'INMY Innovation Lab',
        url,
        description: meta.description,
        parentOrganization: { '@id': `${base}/#organization` },
      });
      break;
    case 'contact':
      graph.push({
        '@type': 'ContactPage',
        '@id': `${url}#page`,
        url,
        name: meta.h1 || 'Contact INMY Solutions',
        description: meta.description,
        mainEntity: { '@id': `${base}/#organization` },
      });
      break;
    default:
      graph.push({
        '@type': 'WebPage',
        '@id': `${url}#page`,
        url,
        name: meta.h1 || meta.title,
        description: meta.description,
        isPartOf: { '@id': `${base}/#website` },
      });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

// ── Static body builder (non-home routes) ────────────────────────────────────
const NAV = [
  ['/', 'Home'],
  ['/services', 'Services'],
  ['/projects', 'Projects'],
  ['/blog', 'Blog'],
  ['/innovation', 'Innovation'],
  ['/industries', 'Industries'],
  ['/academy', 'Academy'],
  ['/careers', 'Careers'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
];

function staticBody(meta, routePath) {
  const nav = NAV.map(
    ([href, label]) =>
      `<li><a href="${href}" style="color:#0B0B0D;text-decoration:none;">${label}</a></li>`
  ).join('');
  const bullets = (meta.sections?.length ? [] : (meta.bullets || []))
    .map(
      (b) =>
        `<li style="font-size:0.95rem;color:#444;line-height:1.7;background:#fff;border:1px solid #E9E9EC;border-radius:10px;padding:12px 16px;">${escText(b)}</li>`
    )
    .join('');
  const articleSections = (meta.sections || [])
    .map(
      (section) => `<section style="margin:0 0 32px;">
        <h2 style="font-size:1.4rem;font-weight:800;color:#0B0B0D;line-height:1.3;margin:0 0 12px;">${escText(section.heading)}</h2>
        ${(section.paragraphs || []).map((paragraph) => `<p style="font-size:1rem;color:#444;line-height:1.8;margin:0 0 14px;">${escText(paragraph)}</p>`).join('')}
      </section>`
    )
    .join('');
  const articleContentSection = articleSections
    ? `<article aria-label="${escAttr(meta.h1 || meta.title)}" style="padding:40px 24px;max-width:860px;margin:0 auto;">${articleSections}</article>`
    : '';
  const faqItems = (meta.faqs || [])
    .map(
      (f) => `<div style="margin-bottom:18px;">
        <h3 style="font-size:1rem;font-weight:700;color:#0B0B0D;margin:0 0 6px;">${escText(f.q)}</h3>
        <p style="font-size:0.9rem;color:#444;line-height:1.7;margin:0;">${escText(f.a)}</p>
      </div>`
    )
    .join('');
  const faqSection = faqItems
    ? `<section style="padding:36px 24px;max-width:860px;margin:0 auto;">
        <h2 style="font-size:1.4rem;font-weight:800;color:#0B0B0D;margin-bottom:16px;">Frequently asked questions</h2>
        ${faqItems}
      </section>`
    : '';
  const links = (meta.links || [])
    .map(
      (l) =>
        `<li><a href="${l.href}" style="color:#9C2FF1;font-weight:600;text-decoration:none;font-size:0.95rem;">${escText(l.label)} →</a></li>`
    )
    .join('');
  const bulletsSection = bullets
    ? `<section style="padding:40px 24px;background:#F7F7F9;border-top:1px solid #E9E9EC;border-bottom:1px solid #E9E9EC;">
        <div style="max-width:860px;margin:0 auto;">
          <h2 style="font-size:1.4rem;font-weight:800;color:#0B0B0D;margin-bottom:16px;">Overview</h2>
          <ul style="list-style:none;padding:0;margin:0;display:grid;gap:10px;">${bullets}</ul>
        </div>
      </section>`
    : '';
  const linksSection = links
    ? `<section style="padding:36px 24px;max-width:860px;margin:0 auto;">
        <h2 style="font-size:1.2rem;font-weight:800;color:#0B0B0D;margin-bottom:12px;">Related pages</h2>
        <ul style="list-style:none;padding:0;margin:0;display:grid;gap:8px;">${links}</ul>
      </section>`
    : '';
  return `
      <header style="background:#fff;border-bottom:1px solid #E9E9EC;padding:14px 24px;display:flex;align-items:center;justify-content:space-between;">
        <a href="/" style="font-weight:800;font-size:1.25rem;color:#0B0B0D;text-decoration:none;">INMY</a>
        <nav aria-label="Main navigation">
          <ul style="display:flex;gap:20px;list-style:none;margin:0;padding:0;font-size:0.875rem;">${nav}</ul>
        </nav>
      </header>
      <main>
        <section style="padding:56px 24px 40px;max-width:860px;margin:0 auto;">
          <h1 style="font-size:2.1rem;font-weight:800;color:#0B0B0D;line-height:1.2;margin-bottom:16px;">${escText(meta.h1 || meta.title)}</h1>
          <p style="font-size:1.05rem;color:#444;line-height:1.7;max-width:720px;">${escText(meta.lead || meta.description)}</p>
          <div style="margin-top:24px;display:flex;gap:12px;flex-wrap:wrap;">
            <a href="/contact" style="display:inline-block;background:#0B0B0D;color:#fff;padding:12px 24px;border-radius:999px;font-size:0.875rem;font-weight:600;text-decoration:none;">Contact INMY</a>
            <a href="${site.whatsapp}" style="display:inline-block;background:#22C55E;color:#fff;padding:12px 24px;border-radius:999px;font-size:0.875rem;font-weight:600;text-decoration:none;" target="_blank" rel="noopener noreferrer">WhatsApp: ${site.phone}</a>
          </div>
        </section>
        ${articleContentSection}
        ${faqSection}
        ${bulletsSection}
        ${linksSection}
        <section style="padding:40px 24px;background:#F7F7F9;border-top:1px solid #E9E9EC;">
          <div style="max-width:860px;margin:0 auto;">
            <h2 style="font-size:1.3rem;font-weight:800;color:#0B0B0D;margin-bottom:12px;">Contact INMY Solutions</h2>
            <p style="font-size:0.95rem;color:#444;line-height:1.7;margin:0;">${escText(site.name)} — ${escText(site.address)}<br />Phone / WhatsApp: ${site.phone} · Email: ${site.email}</p>
            <p style="margin:12px 0 0;font-size:0.85rem;color:#666;">Source page: ${escText(base + routePath)}</p>
          </div>
        </section>
      </main>`;
}

function withBody(html, body) {
  const marker = /(<div id="root">)[\s\S]*?(<\/div>\s*<!-- END STATIC HTML FALLBACK -->)/;
  if (!marker.test(html)) {
    throw new Error('[prerender] static fallback markers not found in template');
  }
  return html.replace(marker, `$1${body}\n    $2`);
}

function writeRouteFile(routePath, html) {
  if (routePath === '/') {
    fs.writeFileSync(path.join(distDir, 'index.html'), html);
    return;
  }
  const target = path.join(distDir, routePath.replace(/^\//, ''), 'index.html');
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html);
}

// ── Content-driven routes: blog articles and project profiles ────────────────
const wordCount = (post) =>
  post.sections.reduce(
    (sum, s) => sum + s.paragraphs.join(' ').split(/\s+/).filter(Boolean).length,
    0
  );
const contentRoutes = [];
for (const post of blogData.posts) {
  const minutes = Math.max(2, Math.round(wordCount(post) / 200));
  contentRoutes.push({
    path: `/blog/${post.slug}`,
    meta: {
      title: `${post.title} | INMY`,
      description: post.description,
      priority: '0.7',
      changefreq: 'monthly',
      schema: 'article',
      publishedAt: post.publishedAt,
      updatedAt: post.updatedAt,
      faqs: post.faqs || [],
      category: post.category,
      h1: post.title,
      lead: `${post.description} — by ${blogData.author?.name || 'Sivasudhan E'} (${blogData.author?.role || 'Founder, INMY'}), ${post.publishedAt}, ${minutes} min read.`,
      sections: post.sections,
      links: [
        { label: 'All articles', href: '/blog' },
        { label: 'Our services', href: '/services' },
        { label: 'Contact INMY', href: '/contact' },
      ],
    },
  });
}
for (const category of portfolioData.categories) {
  contentRoutes.push({
    path: `/projects/${category.id}`,
    meta: {
      title: `${category.category} — Project Profile | INMY`,
      description: category.description,
      priority: '0.7',
      changefreq: 'monthly',
      schema: 'project',
      h1: category.category,
      lead: `${category.description} ${category.techCategory}.`,
      bullets: category.highlights,
      links: [
        { label: 'All projects', href: '/projects' },
        { label: 'Case studies', href: '/case-studies' },
        { label: 'Our services', href: '/services' },
        { label: 'Contact INMY', href: '/contact' },
      ],
    },
  });
}

// ── Emit prerendered routes ──────────────────────────────────────────────────
const routeEntries = [
  ...Object.entries(manifest.routes),
  ...contentRoutes.map((r) => [r.path, r.meta]),
];
let written = 0;
for (const [routePath, meta] of routeEntries) {
  if (!meta.title || !meta.description) {
    throw new Error(`[prerender] route ${routePath} is missing title or description in the manifest`);
  }
  const isHome = routePath === '/';
  let html = applyHead(template, {
    title: meta.title,
    description: meta.description,
    canonicalPath: routePath,
    keepGraph: isHome,
    jsonLd: isHome ? null : buildRouteJsonLd(routePath, meta),
  });
  if (!isHome) {
    html = withBody(html, staticBody(meta, routePath));
  }
  writeRouteFile(routePath, html);
  written += 1;
}

// ── 404 page ─────────────────────────────────────────────────────────────────
let notFound = applyHead(template, {
  title: 'Page Not Found | INMY Solutions',
  description: 'The page you requested does not exist on the INMY Solutions website. Visit our services, academy or contact pages instead.',
  canonicalPath: '/404',
  noindex: true,
  keepGraph: false,
  jsonLd: null,
});
notFound = notFound.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '');
notFound = withBody(
  notFound,
  `
      <header style="background:#fff;border-bottom:1px solid #E9E9EC;padding:14px 24px;">
        <a href="/" style="font-weight:800;font-size:1.25rem;color:#0B0B0D;text-decoration:none;">INMY</a>
      </header>
      <main style="padding:80px 24px;max-width:720px;margin:0 auto;text-align:center;">
        <h1 style="font-size:2rem;font-weight:800;color:#0B0B0D;">Page not found</h1>
        <p style="color:#444;line-height:1.7;">The page you requested does not exist. Try our services, academy or contact pages.</p>
        <p style="margin-top:20px;"><a href="/" style="color:#9C2FF1;font-weight:600;text-decoration:none;">Home</a> · <a href="/services" style="color:#9C2FF1;font-weight:600;text-decoration:none;">Services</a> · <a href="/contact" style="color:#9C2FF1;font-weight:600;text-decoration:none;">Contact</a></p>
      </main>`
);
fs.writeFileSync(path.join(distDir, '404.html'), notFound);

// ── Sitemap from the same manifest ───────────────────────────────────────────
const sitemapUrls = routeEntries
  .map(([routePath, meta]) => {
    const loc = routePath === '/' ? `${base}/` : `${base}${routePath}`;
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${buildDate}</lastmod>\n    <changefreq>${meta.changefreq || 'monthly'}</changefreq>\n    <priority>${meta.priority || '0.75'}</priority>\n  </url>`;
  })
  .join('\n');
fs.writeFileSync(
  path.join(distDir, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`
);

// ── robots.txt from the same manifest ────────────────────────────────────────
fs.writeFileSync(
  path.join(distDir, 'robots.txt'),
  [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin/',
    'Disallow: /api/',
    '',
    '# Search and AI crawlers — explicitly allowed so INMY content is',
    '# discoverable in AI-assisted search surfaces, not just classic results.',
    'User-agent: Bingbot',
    'Allow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: ChatGPT-User',
    'Allow: /',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: Applebot',
    'Allow: /',
    '',
    `Sitemap: ${base}/sitemap.xml`,
    '',
  ].join('\n')
);

console.log(`[prerender] wrote ${written} route HTML files (${routeEntries.length} routes incl. ${contentRoutes.length} content pages), 404.html, sitemap.xml (${routeEntries.length} URLs), robots.txt — build date ${buildDate}`);
