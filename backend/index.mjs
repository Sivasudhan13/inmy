import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { connectStorage, createStorageAdapter } from './db.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load backend/.env variables if present (without overwriting existing process.env)
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

const FRONTEND_DIST = path.join(__dirname, '..', 'frontend', 'dist');
const PORT = Number(process.env.PORT || 4000);
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || 'inmy@2026';
const SITE_URL = process.env.SITE_URL || 'https://inmy-frontend-wcbw.vercel.app';
const CORS_ORIGINS = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const activeTokens = new Set();

const DEFAULT_SEO = {
  siteName: 'INMY Solutions',
  siteUrl: SITE_URL,
  defaultKeywords:
    'INMY, INMY Solutions, mobile app development Tamil Nadu, software company Tiruppur, AI development Tamil Nadu, app developers Coimbatore, INMY Academy, campus placement training, WFH internship',
  routes: {
    // ── Core pages ──────────────────────────────────────────────────────
    '/': {
      title: 'INMY Solutions | Mobile App Development, AI & Software Company in Tamil Nadu',
      description:
        'INMY Solutions (UDYAM-TN-28-0239662) — mobile app development, web development, AI innovation, and software engineering company in Tiruppur, Tamil Nadu. We serve businesses and startups across India.',
      keywords:
        'INMY, INMY Solutions, mobile app development company Tamil Nadu, software company Tiruppur, AI development Tamil Nadu, app developers near me, Android iOS app development',
    },
    '/about': {
      title: 'About INMY Solutions | Founded by Sivasudhan E — Tiruppur, Tamil Nadu',
      description:
        'INMY Solutions was founded by Sivasudhan E in Tiruppur, Tamil Nadu. MSME Registered: UDYAM-TN-28-0239662. We build mobile apps, web platforms, AI systems, and train software engineers.',
      keywords:
        'About INMY Solutions, Sivasudhan E, INMY founder, software company Tiruppur Tamil Nadu, MSME registered technology company',
    },
    '/services': {
      title: 'INMY Services | Mobile App, Web, AI & Software Development — Tamil Nadu',
      description:
        'Android & iOS mobile app development, web application development, AI & ML systems, UI/UX design, and custom software automation by INMY Solutions — Tiruppur, Tamil Nadu, India.',
      keywords:
        'INMY services, mobile app development, Android iOS app development, web development, AI development, software development Tamil Nadu, custom software Tiruppur',
    },
    '/innovation': {
      title: 'INMY Innovation & R&D | AI, Computer Vision & Neuroscience — Tamil Nadu',
      description:
        'INMY Innovation Lab — Applied AI, Computer Vision, Machine Learning, and Neuroscience (Brain-Computer Interface) research in Tamil Nadu, India.',
      keywords:
        'INMY innovation, AI R&D Tamil Nadu, artificial intelligence development, computer vision, neuroscience BCI research India, AI innovation company Tiruppur',
    },
    '/industries': {
      title: 'INMY Industries | Food Tech, AI, FinTech & Enterprise Digital Platforms',
      description:
        'INMY builds digital platforms and mobile ecosystems for Food Tech, FinTech, Healthcare, Hyperlocal Services, and Enterprise clients across Tamil Nadu and India.',
      keywords:
        'INMY industries, food tech app development, fintech app development, healthcare software Tamil Nadu, enterprise mobile app development India',
    },
    '/projects': {
      title: 'INMY Portfolio | Mobile Apps, AI & Web Projects — Tamil Nadu',
      description:
        'Explore INMY Solutions portfolio — mobile ecosystems, AI assistants, digital platforms, and custom software projects built for clients across Tamil Nadu and India.',
      keywords:
        'INMY portfolio, mobile app projects Tamil Nadu, software portfolio, AI projects India, web development portfolio Tiruppur',
    },
    '/academy': {
      title: 'INMY Academy | Campus Placement Training, WFH Internships & Tech Courses — Tamil Nadu',
      description:
        'INMY Academy offers campus placement training for colleges, Work-From-Home (WFH) internships, and Full-Stack, Mobile & AI development courses in Tamil Nadu.',
      keywords:
        'INMY Academy, campus placement training Tamil Nadu, WFH internship Tamil Nadu, software course Tamil Nadu, engineering internship, full stack course, AI course',
    },
    '/careers': {
      title: 'INMY Careers & Internships | Join INMY Solutions — Tiruppur, Tamil Nadu',
      description:
        'Explore career opportunities and remote internships at INMY Solutions. Join our engineering and research teams based in Tiruppur, Tamil Nadu.',
      keywords:
        'INMY careers, software engineering jobs Tamil Nadu, tech internships Tiruppur, remote internship Tamil Nadu, app developer jobs',
    },
    '/contact': {
      title: 'Contact INMY Solutions | +91 81443 37544 — Tiruppur, Tamil Nadu, India',
      description:
        'Contact INMY Solutions for mobile app development, web development, AI R&D, or INMY Academy partnerships. Call +91 81443 37544 or email sivasudhanesakkidurai@gmail.com.',
      keywords:
        'contact INMY Solutions, INMY phone number, software company contact Tiruppur, app development inquiry Tamil Nadu',
    },
    // ── Service sub-pages ────────────────────────────────────────────────
    '/services/mobile-app-development': {
      title: 'Mobile App Development Company in Tamil Nadu | Android & iOS — INMY Solutions',
      description:
        'INMY Solutions builds custom Android and iOS mobile applications for businesses in Tiruppur, Coimbatore, Erode, Chennai, and India. React Native & native app development.',
      keywords:
        'mobile app development company Tamil Nadu, Android app development Tiruppur, iOS app development Coimbatore, React Native developers Tamil Nadu, custom mobile app development India',
    },
    '/services/android-app-development': {
      title: 'Android App Development Company — Tiruppur, Coimbatore, Tamil Nadu | INMY',
      description:
        'Professional Android application development by INMY Solutions for businesses in Tiruppur, Coimbatore, Erode, and India.',
      keywords:
        'Android app development company Tamil Nadu, Android developers Tiruppur, Android app development Coimbatore, Android application development India',
    },
    '/services/ios-app-development': {
      title: 'iOS App Development Company — Tamil Nadu, India | INMY Solutions',
      description:
        'Custom iOS mobile app development by INMY Solutions for businesses in Tamil Nadu. Native Swift or React Native for iPhone and iPad.',
      keywords:
        'iOS app development company Tamil Nadu, iPhone app development Tiruppur, iOS developer Coimbatore, custom iOS app Tamil Nadu',
    },
    '/services/web-development': {
      title: 'Web Development Company in Tamil Nadu | React, MERN & Full-Stack — INMY',
      description:
        'INMY Solutions builds modern, responsive websites and web applications using React, Node.js, and MERN stack for businesses in Tiruppur, Coimbatore, Erode, and Chennai.',
      keywords:
        'web development company Tamil Nadu, website development Tiruppur, React web development Coimbatore, MERN stack development Tamil Nadu, website developers near me Tamil Nadu',
    },
    '/services/custom-software-development': {
      title: 'Custom Software Development Company — Tamil Nadu, India | INMY Solutions',
      description:
        'INMY Solutions delivers custom software for startups and businesses in Tamil Nadu. SaaS platforms, business management software, and enterprise solutions.',
      keywords:
        'custom software development Tamil Nadu, software company Tiruppur, software development Coimbatore, business software development India, SaaS development Tamil Nadu',
    },
    '/services/ai-development': {
      title: 'AI Development Company in Tamil Nadu | Artificial Intelligence Solutions — INMY',
      description:
        'INMY Solutions builds AI-powered applications, intelligent chatbots, machine learning systems, and AI automation for businesses in Tamil Nadu and India.',
      keywords:
        'AI development company Tamil Nadu, artificial intelligence development Tiruppur, machine learning Tamil Nadu, AI solutions Coimbatore, AI chatbot development India',
    },
    '/services/business-automation': {
      title: 'Business Automation Services — Tamil Nadu, India | INMY Solutions',
      description:
        'Automate your business workflows with INMY Solutions. Intelligent automation systems, process automation tools, and digital workflow solutions for Tamil Nadu businesses.',
      keywords:
        'business automation Tamil Nadu, workflow automation Tiruppur, process automation Coimbatore, intelligent automation India, digital automation solutions Tamil Nadu',
    },
    '/services/ecommerce-development': {
      title: 'E-commerce App & Website Development — Tamil Nadu | INMY Solutions',
      description:
        'INMY Solutions builds e-commerce websites and mobile apps for businesses in Tamil Nadu. Custom online stores, marketplace platforms, and digital commerce solutions.',
      keywords:
        'ecommerce development Tamil Nadu, online store development Tiruppur, ecommerce app development Coimbatore, marketplace development India',
    },
    '/services/react-native-development': {
      title: 'React Native App Development Company — India | INMY Solutions',
      description:
        'INMY Solutions builds cross-platform mobile apps using React Native for businesses across India. One codebase for Android and iOS — faster delivery, lower cost.',
    },
    '/services/api-integration': {
      title: 'API Integration & Development Services — India | INMY Solutions',
      description:
        'INMY Solutions designs and integrates REST APIs, GraphQL APIs, and third-party API integrations for businesses across India. Payment gateways, CRMs, delivery platforms, and more.',
    },
    '/services/saas-development': {
      title: 'SaaS Application Development Company — India | INMY Solutions',
      description:
        'INMY Solutions builds Software as a Service (SaaS) applications for startups and businesses in India. Multi-tenant architecture, subscription billing, and scalable cloud-ready products.',
    },
    '/services/business-app-development': {
      title: 'Business App Development Company — Tamil Nadu & India | INMY Solutions',
      description:
        'INMY Solutions builds business apps that run your operations — billing, field tracking, inventory, approvals and customer portals — for businesses across Tamil Nadu and India.',
    },
    '/services/digital-transformation': {
      title: 'Digital Transformation Services — Tamil Nadu & India | INMY Solutions',
      description:
        'INMY Solutions moves business operations online step by step — process mapping, structured data systems, staff-facing tools and reporting, without big-bang rewrites.',
    },
    '/services/startup-development': {
      title: 'Startup Technology Development — MVPs & Product Iteration | INMY Solutions',
      description:
        'INMY Solutions is a startup engineering partner — MVP scoping, mobile and web builds, backend APIs and iteration support after launch. You own the code from day one.',
    },
    '/projects': {
      title: 'INMY Projects | Mobile Apps, AI, Web Platforms & Custom Software',
      description:
        'Engineering profiles of systems built by INMY Solutions — mobile application platforms, commerce and booking systems, AI applications, internal business tools and applied R&D.',
    },
    '/case-studies': {
      title: 'INMY Case Studies | Engineering Profiles by Category',
      description:
        'How INMY engineers systems — category-level case studies covering mobile platforms, commerce, booking, hyperlocal services, AI applications and internal business software.',
    },
    '/blog': {
      title: 'INMY Blog | Applied AI, Mobile & Web Development, Business Automation',
      description:
        'Practical articles from the INMY engineering team on applied AI, mobile and web development, business automation and working with software companies.',
    },
    '/locations/tamil-nadu': {
      title: 'Software & App Development Company Serving Tamil Nadu | INMY Solutions',
      description:
        'INMY Solutions is a Tamil Nadu technology company (UDYAM-TN-28-0239662) building mobile apps, web platforms, custom software and AI systems for businesses across the state.',
    },
    '/locations/bangalore': {
      title: 'App & Software Development for Bangalore Startups | INMY Solutions',
      description:
        'INMY Solutions serves Bangalore startups and businesses with MVP development, SaaS builds, web platforms and AI integration — delivered remotely by a Tamil Nadu engineering team.',
    },
    '/locations/india': {
      title: 'App & Software Development Company for Businesses Across India | INMY Solutions',
      description:
        'INMY Solutions builds mobile apps, web platforms, custom software, SaaS products and AI systems for businesses across India — remote delivery, milestone pricing, code you own.',
    },
    // ── Academy / Training pages ─────────────────────────────────────────
    '/academy/mern-stack': {
      title: 'MERN Stack Training in Tamil Nadu | INMY Academy',
      description:
        'Learn MERN Stack (MongoDB, Express, React, Node.js) with practical projects at INMY Academy in Tamil Nadu. Industry-ready full-stack development training.',
      keywords:
        'MERN stack training Tamil Nadu, MongoDB Express React Node training, full stack development course Tamil Nadu, INMY Academy MERN course',
    },
    '/academy/full-stack': {
      title: 'Full Stack Development Training — Tamil Nadu | INMY Academy',
      description:
        'Full stack web development training with real project experience at INMY Academy. Learn React, Node.js, databases, and deployment for a software engineering career.',
      keywords:
        'full stack development training Tamil Nadu, web development course Tamil Nadu, React Node training, INMY Academy full stack',
    },
    '/academy/internship': {
      title: 'Software Engineering Internship Program — WFH | INMY Academy',
      description:
        'Work-From-Home software engineering internship program at INMY Academy. Practical project experience in mobile, web, and AI development for students across Tamil Nadu.',
      keywords:
        'software internship Tamil Nadu, WFH internship Tamil Nadu, work from home internship, software engineering internship, INMY Academy internship',
    },
    // ── Career support pages ─────────────────────────────────────────────
    '/career-support': {
      title: 'Software Career Guidance for Freshers — Tamil Nadu | INMY Solutions',
      description:
        'Career guidance and job readiness support for software engineering freshers in Tamil Nadu. Resume preparation, interview preparation, and practical skill development at INMY.',
      keywords:
        'software career guidance Tamil Nadu, fresher career support, software job preparation Tamil Nadu, interview preparation for freshers, INMY career support',
    },
    // ── Location pages ───────────────────────────────────────────────────
    '/locations/tiruppur': {
      title: 'Mobile App & Software Development Company in Tiruppur | INMY Solutions',
      description:
        'INMY Solutions is a government-registered (UDYAM-TN-28-0239662) mobile app and software development company based in Tiruppur, Tamil Nadu. Serving local businesses and startups.',
      keywords:
        'mobile app development company Tiruppur, software company Tiruppur, app developers Tiruppur, website development Tiruppur, Android app development Tiruppur',
    },
    '/locations/coimbatore': {
      title: 'Mobile App & Software Development Company in Coimbatore | INMY Solutions',
      description:
        'INMY Solutions serves businesses in Coimbatore with mobile app development, web development, custom software, and AI solutions.',
      keywords:
        'mobile app development company Coimbatore, software company Coimbatore, app developers Coimbatore, website development Coimbatore, AI development Coimbatore',
    },
    '/locations/erode': {
      title: 'Mobile App & Software Development Company in Erode | INMY Solutions',
      description:
        'INMY Solutions provides mobile app development, web development, and custom software services to businesses in Erode, Tamil Nadu.',
      keywords:
        'mobile app development company Erode, software company Erode, app developers Erode, website development Erode, custom software Erode',
    },
    '/locations/chennai': {
      title: 'Mobile App & Software Development Services in Chennai | INMY Solutions',
      description:
        'INMY Solutions serves businesses in Chennai with mobile app development, AI solutions, web applications, and custom software engineering.',
      keywords:
        'mobile app development Chennai, software development company Chennai, app developers Chennai, web development Chennai, AI development Chennai',
    },
  },
};

// Priority map for sitemap generation
const ROUTE_PRIORITY = {
  '/': '1.0',
  '/services': '0.95',
  '/services/mobile-app-development': '0.95',
  '/academy': '0.92',
  '/innovation': '0.9',
  '/services/android-app-development': '0.9',
  '/services/ios-app-development': '0.9',
  '/services/web-development': '0.9',
  '/services/custom-software-development': '0.9',
  '/services/ai-development': '0.9',
  '/services/business-automation': '0.85',
  '/services/ecommerce-development': '0.85',
  '/services/react-native-development': '0.9',
  '/services/api-integration': '0.85',
  '/services/saas-development': '0.9',
  '/services/business-app-development': '0.85',
  '/services/digital-transformation': '0.85',
  '/services/startup-development': '0.85',
  '/locations/tamil-nadu': '0.8',
  '/locations/bangalore': '0.78',
  '/locations/india': '0.8',
  '/projects': '0.82',
  '/case-studies': '0.8',
  '/blog': '0.85',
  '/locations/tiruppur': '0.88',
  '/locations/coimbatore': '0.85',
  '/locations/erode': '0.82',
  '/locations/chennai': '0.82',
  '/industries': '0.82',
  '/projects': '0.82',
  '/about': '0.8',
  '/contact': '0.85',
  '/careers': '0.8',
  '/academy/mern-stack': '0.78',
  '/academy/full-stack': '0.78',
  '/academy/internship': '0.8',
  '/career-support': '0.75',
};

// Stable lastmod for the backend-generated sitemap: the date this backend
// process was deployed. Refreshing <lastmod> to "today" on every request made
// the date meaningless; crawlers learn to ignore dates that always change.
const SERVER_START_DAY = new Date().toISOString().slice(0, 10);
const storage = createStorageAdapter(DEFAULT_SEO);

function getDateKeys() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return { dayKey: `${yyyy}-${mm}-${dd}`, monthKey: `${yyyy}-${mm}` };
}

function buildSitemapXml(seo) {
  const base = (seo?.siteUrl || SITE_URL).replace(/\/+$/, '');
  // Use all routes from the live SEO config, plus any new routes from ROUTE_PRIORITY
  // that may not be in the DB yet (new pages added after last DB seed)
  const routeSet = new Set([
    ...Object.keys(seo?.routes || DEFAULT_SEO.routes),
    ...Object.keys(ROUTE_PRIORITY),
  ]);
  const today = SERVER_START_DAY;

  const urls = [...routeSet]
    .sort((a, b) => {
      const pa = parseFloat(ROUTE_PRIORITY[a] || '0.75');
      const pb = parseFloat(ROUTE_PRIORITY[b] || '0.75');
      return pb - pa;
    })
    .map((route) => {
      const priority = ROUTE_PRIORITY[route] || '0.75';
      const changefreq =
        route === '/' || route === '/services' || route === '/academy'
          ? 'weekly'
          : 'monthly';
      return `  <url>\n    <loc>${base}${route === '/' ? '/' : route}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
}

function escapeAttr(val = '') {
  return String(val).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const token = auth.slice(7).trim();
  if (!activeTokens.has(token)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  return next();
}

const app = express();
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || CORS_ORIGINS.length === 0 || CORS_ORIGINS.includes(origin)) {
        return cb(null, true);
      }
      if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) || /\.vercel\.app$/.test(origin)) {
        return cb(null, true);
      }
      return cb(new Error('Not allowed by CORS'));
    },
  })
);
app.use(express.json({ limit: '1mb' }));

// Express SEO Crawler Headers
app.use((req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/admin')) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  } else {
    res.setHeader(
      'X-Robots-Tag',
      'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );
  }
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'inmy-express-backend',
    database: process.env.MONGODB_URI ? 'mongodb-atlas' : 'local-json',
  });
});

app.get('/sitemap.xml', async (_req, res) => {
  const seo = await storage.getSeo();
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.type('application/xml').send(buildSitemapXml(seo));
});

app.get('/robots.txt', async (_req, res) => {
  const seo = await storage.getSeo();
  const base = (seo?.siteUrl || SITE_URL).replace(/\/+$/, '');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res
    .type('text/plain')
    .send(`User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\n\n# AI crawlers explicitly allowed\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`);
});

app.post('/api/analytics/visit', async (req, res) => {
  const visitPath =
    typeof req.body?.path === 'string' && req.body.path ? req.body.path : '/';
  if (visitPath.startsWith('/admin')) {
    return res.json({ ok: true, skipped: true });
  }
  const { dayKey, monthKey } = getDateKeys();
  const counts = await storage.recordVisit(visitPath, dayKey, monthKey);
  return res.json({ ok: true, ...counts });
});
// Conversion event ingestion — public endpoint with strict whitelisting so the
// frontend can log phone/email/WhatsApp/enquiry CTA clicks without exposing
// anything writable beyond a capped event record.
const LEAD_EVENT_TYPES = new Set([
  'phone_cta',
  'email_cta',
  'whatsapp_cta',
  'service_enquiry',
  'contact_form_submitted',
  'contact_form_failed',
  'project_enquiry',
  'blog_share',
]);
app.post('/api/analytics/lead', async (req, res) => {
  const body = req.body || {};
  const type = LEAD_EVENT_TYPES.has(body.type) ? body.type : null;
  if (!type) {
    return res.status(400).json({ ok: false, error: 'invalid event type' });
  }
  const clean = (v, max) =>
    typeof v === 'string' ? v.replace(/[\r\n\t]/g, ' ').slice(0, max) : '';
  const entry = {
    id: `EV-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
    type,
    detail: clean(body.detail, 160),
    page: clean(body.page, 120),
    createdAt: new Date().toISOString(),
  };
  await storage.insert('leadEvents', entry);
  return res.status(201).json({ ok: true });
});

app.get('/api/seo', async (_req, res) => {
  const seo = await storage.getSeo();
  // Always return the authoritative SITE_URL regardless of what is stored.
  // The DB may hold a stale or wrong domain set via the admin panel.
  if (seo && seo.siteUrl !== SITE_URL) {
    seo.siteUrl = SITE_URL;
  }
  res.json(seo);
});

app.post('/api/enquiries', async (req, res) => {
  const body = req.body || {};
  const entry = {
    id: `ENQ-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`,
    source: body.source || 'website',
    category: body.category || 'General',
    audience: body.audience || 'general',
    name: body.name || '',
    organization: body.organization || '',
    designation: body.designation || '',
    city: body.city || '',
    contact: body.contact || '',
    program: body.program || '',
    courseSelected: body.courseSelected || '',
    batchSize: body.batchSize || '',
    preferredSchedule: body.preferredSchedule || '',
    message: body.message || '',
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  await storage.insert('enquiries', entry);
  res.status(201).json({ ok: true, enquiry: entry });
});

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  if (username === ADMIN_USER && password === ADMIN_PASS) {
    const token = crypto.randomBytes(24).toString('hex');
    activeTokens.add(token);
    return res.json({ ok: true, token, user: ADMIN_USER });
  }
  return res.status(401).json({ error: 'Invalid admin credentials' });
});

app.get('/api/admin/verify', requireAdmin, (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/analytics/summary', requireAdmin, async (_req, res) => {
  const analytics = await storage.getAnalytics();
  const { dayKey, monthKey } = getDateKeys();

  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(d.getDate()).padStart(2, '0')}`;
    last7Days.push({
      date: key,
      label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      count: analytics.dailyCounts[key] || 0,
    });
  }

  const topPages = Object.entries(analytics.pageCounts || {})
    .map(([page, count]) => ({ page: page.replace(/_/g, '.'), count }))
    .sort((a, b) => b.count - a.count);

  res.json({
    todayCount: analytics.dailyCounts[dayKey] || 0,
    monthCount: analytics.monthlyCounts[monthKey] || 0,
    totalCount: analytics.totalVisits || 0,
    monthKey,
    dayKey,
    last7Days,
    topPages,
  });
});

app.get('/api/enquiries', requireAdmin, async (_req, res) => {
  const enquiries = await storage.list('enquiries');
  res.json({ enquiries });
});

app.patch('/api/enquiries/:id', requireAdmin, async (req, res) => {
  const updated = await storage.updateById('enquiries', req.params.id, {
    status: req.body?.status,
  });
  if (!updated) return res.status(404).json({ error: 'Enquiry not found' });
  return res.json({ ok: true, enquiry: updated });
});

app.delete('/api/enquiries/:id', requireAdmin, async (req, res) => {
  await storage.deleteById('enquiries', req.params.id);
  res.json({ ok: true });
});

// Public Certificate Verification
app.get('/api/certificates/verify/:certNumber', async (req, res) => {
  const query = String(req.params.certNumber || '').trim().toUpperCase();
  if (!query) {
    return res.status(400).json({ valid: false, error: 'Certificate ID required' });
  }
  const found = await storage.findCertificateByNumber(query);
  if (!found) {
    return res.json({ valid: false });
  }
  return res.json({
    valid: found.status !== 'revoked',
    status: found.status,
    certificate: {
      certNumber: found.certNumber,
      recipientName: found.recipientName,
      collegeOrOrg: found.collegeOrOrg,
      programType: found.programType,
      courseOrTrack: found.courseOrTrack,
      issueDate: found.issueDate,
      duration: found.duration,
      status: found.status,
    },
  });
});

app.get('/api/certificates', requireAdmin, async (_req, res) => {
  const certificates = await storage.list('certificates');
  res.json({ certificates });
});

app.post('/api/certificates', requireAdmin, async (req, res) => {
  const body = req.body || {};
  const existing = await storage.list('certificates');
  const year = new Date().getFullYear();
  const nextSeq = String(existing.length + 1).padStart(4, '0');
  const certNumber =
    (body.certNumber && String(body.certNumber).trim().toUpperCase()) ||
    `INMY-CERT-${year}-${nextSeq}`;

  if (existing.some((c) => String(c.certNumber).toUpperCase() === certNumber)) {
    return res.status(409).json({ error: `Certificate ID ${certNumber} already exists` });
  }

  const record = {
    id: `CERT-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`,
    certNumber,
    recipientName: body.recipientName || '',
    collegeOrOrg: body.collegeOrOrg || '',
    programType: body.programType || 'Work-From-Home Internship',
    courseOrTrack: body.courseOrTrack || '',
    duration: body.duration || '',
    issueDate: body.issueDate || getDateKeys().dayKey,
    status: 'active',
    createdAt: new Date().toISOString(),
  };

  await storage.insert('certificates', record);
  return res.status(201).json({ ok: true, certificate: record });
});

app.patch('/api/certificates/:id', requireAdmin, async (req, res) => {
  const updated = await storage.updateById('certificates', req.params.id, {
    status: req.body?.status,
  });
  if (!updated) return res.status(404).json({ error: 'Certificate not found' });
  return res.json({ ok: true, certificate: updated });
});

app.delete('/api/certificates/:id', requireAdmin, async (req, res) => {
  await storage.deleteById('certificates', req.params.id);
  res.json({ ok: true });
});

// College Signed MoUs
app.get('/api/mous', requireAdmin, async (_req, res) => {
  const mous = await storage.list('mous');
  res.json({ mous });
});

app.post('/api/mous', requireAdmin, async (req, res) => {
  const body = req.body || {};
  const existing = await storage.list('mous');
  const year = new Date().getFullYear();
  const nextSeq = String(existing.length + 1).padStart(4, '0');
  const mouNumber =
    (body.mouNumber && String(body.mouNumber).trim().toUpperCase()) ||
    `INMY-MOU-${year}-${nextSeq}`;

  const record = {
    id: `MOU-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`,
    mouNumber,
    collegeName: body.collegeName || '',
    city: body.city || '',
    tpoName: body.tpoName || '',
    contact: body.contact || '',
    programScope: body.programScope || 'Campus Placement Training',
    batchSize: body.batchSize || '',
    signedDate: body.signedDate || getDateKeys().dayKey,
    validUntil: body.validUntil || '',
    status: body.status || 'signed',
    notes: body.notes || '',
    createdAt: new Date().toISOString(),
  };

  await storage.insert('mous', record);
  return res.status(201).json({ ok: true, mou: record });
});

app.patch('/api/mous/:id', requireAdmin, async (req, res) => {
  const updated = await storage.updateById('mous', req.params.id, {
    status: req.body?.status,
  });
  if (!updated) return res.status(404).json({ error: 'MoU not found' });
  return res.json({ ok: true, mou: updated });
});

app.delete('/api/mous/:id', requireAdmin, async (req, res) => {
  await storage.deleteById('mous', req.params.id);
  res.json({ ok: true });
});

// Student Course & WFH Enrollments
app.get('/api/enrollments', requireAdmin, async (_req, res) => {
  const enrollments = await storage.list('enrollments');
  res.json({ enrollments });
});

app.post('/api/enrollments', requireAdmin, async (req, res) => {
  const body = req.body || {};
  const existing = await storage.list('enrollments');
  const year = new Date().getFullYear();
  const nextSeq = String(existing.length + 1).padStart(4, '0');
  const enrollmentId = `INMY-ENR-${year}-${nextSeq}`;

  const record = {
    id: `ENR-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`,
    enrollmentId,
    studentName: body.studentName || '',
    collegeAndYear: body.collegeAndYear || '',
    contact: body.contact || '',
    track: body.track || 'Course Enrollment',
    courseName: body.courseName || '',
    batchName: body.batchName || '',
    feeStatus: body.feeStatus || 'pending',
    progressStatus: body.progressStatus || 'ongoing',
    enrolledDate: body.enrolledDate || getDateKeys().dayKey,
    createdAt: new Date().toISOString(),
  };

  await storage.insert('enrollments', record);
  return res.status(201).json({ ok: true, enrollment: record });
});

app.patch('/api/enrollments/:id', requireAdmin, async (req, res) => {
  const patch = {};
  if (req.body?.feeStatus) patch.feeStatus = req.body.feeStatus;
  if (req.body?.progressStatus) patch.progressStatus = req.body.progressStatus;
  const updated = await storage.updateById('enrollments', req.params.id, patch);
  if (!updated) return res.status(404).json({ error: 'Enrollment not found' });
  return res.json({ ok: true, enrollment: updated });
});

app.delete('/api/enrollments/:id', requireAdmin, async (req, res) => {
  await storage.deleteById('enrollments', req.params.id);
  res.json({ ok: true });
});

app.put('/api/seo', requireAdmin, async (req, res) => {
  const body = req.body || {};
  // The siteUrl field is controlled by the SITE_URL env var, not the admin panel.
  // Strip any siteUrl from admin updates so the DB can never override the
  // authoritative domain with a wrong value.
  delete body.siteUrl;
  const saved = await storage.saveSeo(body);
  // Return the saved config with the authoritative siteUrl injected.
  if (saved) saved.siteUrl = SITE_URL;
  res.json({ ok: true, seo: saved });
});

if (fs.existsSync(FRONTEND_DIST)) {
  app.use(express.static(FRONTEND_DIST, { index: false }));
  app.use((req, res, next) => {
    if (
      req.method !== 'GET' ||
      req.path.startsWith('/api') ||
      req.path === '/sitemap.xml' ||
      req.path === '/robots.txt'
    ) {
      return next();
    }
    const indexFile = path.join(FRONTEND_DIST, 'index.html');
    if (!fs.existsSync(indexFile)) return next();

    storage.getSeo().then((seo) => {
      const routeMeta =
        seo?.routes?.[req.path] || seo?.routes?.['/'] || DEFAULT_SEO.routes['/'];
      const canonical = `${(seo?.siteUrl || SITE_URL).replace(/\/+$/, '')}${
        req.path === '/' ? '/' : req.path
      }`;
      let html = fs.readFileSync(indexFile, 'utf8');
      html = html
        .replace(/<title>.*?<\/title>/is, `<title>${escapeAttr(routeMeta.title)}</title>`)
        .replace(
          /<meta\s+name="description"[\s\S]*?\/>/i,
          `<meta name="description" content="${escapeAttr(routeMeta.description)}" />`
        )
        .replace(
          /<meta\s+name="keywords"[\s\S]*?\/>/i,
          `<meta name="keywords" content="${escapeAttr(
            routeMeta.keywords || seo?.defaultKeywords
          )}" />`
        )
        .replace(
          /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/i,
          `<link rel="canonical" href="${escapeAttr(canonical)}" />`
        );
      res.type('html').send(html);
    });
  });
}

connectStorage(DEFAULT_SEO)
  .then(async () => {
    // Startup migration: if the persisted siteUrl in the DB is wrong
    // (e.g. set to a planned custom domain that is not yet live), reset it
    // to the authoritative SITE_URL so /api/seo never returns a wrong domain.
    const currentSeo = await storage.getSeo();
    if (currentSeo && currentSeo.siteUrl && currentSeo.siteUrl !== SITE_URL) {
      console.log(`[startup] correcting siteUrl: ${currentSeo.siteUrl} → ${SITE_URL}`);
      await storage.saveSeo({ ...currentSeo, siteUrl: SITE_URL });
    }
    // Seed IntentMesh defaults if not present
    await storage.seedIntentMesh(INTENTMESH_DEFAULTS);
    app.listen(PORT, () => {
      console.log(`INMY Express Backend Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize storage:', err);
    process.exit(1);
  });

// ═══════════════════════════════════════════════════════════════════════════════
// INMY INTENTMESH — Search Intelligence Engine
// All 10 modules wired to /api/intentmesh/* endpoints
// Data is stored in MongoDB (or local JSON) alongside existing collections.
// ═══════════════════════════════════════════════════════════════════════════════

// ── IntentMesh default seed data ───────────────────────────────────────────────
const INTENTMESH_DEFAULTS = {

  // Module 1 — Human Intent Engine: keyword-to-page mapping
  keywords: [
    // Mobile & Business searches
    { id:'k001', phrase:'need an app for my business', intent:'transactional', category:'mobile-app', location:'Tamil Nadu', language:'en', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k002', phrase:'app development for small business', intent:'commercial', category:'mobile-app', location:'Tamil Nadu', language:'en', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k003', phrase:'custom app for my company', intent:'transactional', category:'mobile-app', location:'India', language:'en', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k004', phrase:'business mobile app developers', intent:'commercial', category:'mobile-app', location:'Tamil Nadu', language:'en', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k005', phrase:'app developers near me', intent:'local', category:'mobile-app', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k006', phrase:'mobile application development agency', intent:'commercial', category:'mobile-app', location:'Tamil Nadu', language:'en', page:'/services', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k007', phrase:'Android app development services', intent:'commercial', category:'android', location:'Tamil Nadu', language:'en', page:'/services/android-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k008', phrase:'startup application development', intent:'commercial', category:'mobile-app', location:'India', language:'en', page:'/services/mobile-app-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k009', phrase:'app development quotation', intent:'transactional', category:'mobile-app', location:'India', language:'en', page:'/contact', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k010', phrase:'how to build an app for my business', intent:'informational', category:'mobile-app', location:'India', language:'en', page:'/services/mobile-app-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k011', phrase:'how much does a business app cost', intent:'informational', category:'mobile-app', location:'India', language:'en', page:'/services/mobile-app-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    // Training searches
    { id:'k012', phrase:'IT training institute near me', intent:'local', category:'training', location:'Tamil Nadu', language:'en', page:'/academy', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k013', phrase:'software development training', intent:'commercial', category:'training', location:'Tamil Nadu', language:'en', page:'/academy', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k014', phrase:'MERN stack training in Tamil Nadu', intent:'commercial', category:'training', location:'Tamil Nadu', language:'en', page:'/academy/mern-stack', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k015', phrase:'full stack developer training', intent:'commercial', category:'training', location:'Tamil Nadu', language:'en', page:'/academy/full-stack', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k016', phrase:'practical coding classes', intent:'commercial', category:'training', location:'Tamil Nadu', language:'en', page:'/academy', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k017', phrase:'software development internship', intent:'commercial', category:'internship', location:'Tamil Nadu', language:'en', page:'/academy/internship', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k018', phrase:'project based IT training', intent:'commercial', category:'training', location:'Tamil Nadu', language:'en', page:'/academy', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k019', phrase:'web development training for beginners', intent:'informational', category:'training', location:'Tamil Nadu', language:'en', page:'/academy/full-stack', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k020', phrase:'IT training with placement assistance', intent:'commercial', category:'training', location:'Tamil Nadu', language:'en', page:'/academy', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k021', phrase:'React JS training near me', intent:'local', category:'training', location:'Tamil Nadu', language:'en', page:'/academy/mern-stack', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    // Placement & Career searches
    { id:'k022', phrase:'fresher placement assistance', intent:'commercial', category:'career', location:'Tamil Nadu', language:'en', page:'/career-support', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k023', phrase:'software jobs for freshers', intent:'commercial', category:'career', location:'Tamil Nadu', language:'en', page:'/career-support', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k024', phrase:'IT career guidance', intent:'informational', category:'career', location:'Tamil Nadu', language:'en', page:'/career-support', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k025', phrase:'software developer interview preparation', intent:'commercial', category:'career', location:'India', language:'en', page:'/career-support', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k026', phrase:'MERN stack fresher jobs', intent:'commercial', category:'career', location:'India', language:'en', page:'/career-support', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k027', phrase:'internship for software students', intent:'commercial', category:'internship', location:'Tamil Nadu', language:'en', page:'/academy/internship', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k028', phrase:'resume preparation for IT freshers', intent:'commercial', category:'career', location:'India', language:'en', page:'/career-support', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k029', phrase:'career support for engineering students', intent:'commercial', category:'career', location:'Tamil Nadu', language:'en', page:'/career-support', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k030', phrase:'software development career guidance', intent:'informational', category:'career', location:'Tamil Nadu', language:'en', page:'/career-support', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    // Tamil / Tanglish searches
    { id:'k031', phrase:'business ku app create panna', intent:'transactional', category:'mobile-app', location:'Tamil Nadu', language:'tanglish', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k032', phrase:'oru mobile app develop panna', intent:'informational', category:'mobile-app', location:'Tamil Nadu', language:'tanglish', page:'/services/mobile-app-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k033', phrase:'app create panna company', intent:'transactional', category:'mobile-app', location:'Tamil Nadu', language:'tanglish', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k034', phrase:'company ku software venum', intent:'transactional', category:'software', location:'Tamil Nadu', language:'tanglish', page:'/services/custom-software-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k035', phrase:'en business ku mobile app venum', intent:'transactional', category:'mobile-app', location:'Tamil Nadu', language:'tanglish', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k036', phrase:'website develop panna company', intent:'transactional', category:'web', location:'Tamil Nadu', language:'tanglish', page:'/services/web-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k037', phrase:'IT course with placement', intent:'commercial', category:'training', location:'Tamil Nadu', language:'tanglish', page:'/academy', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k038', phrase:'software job kidaikka training', intent:'commercial', category:'training', location:'Tamil Nadu', language:'tanglish', page:'/academy', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k039', phrase:'fresher ku IT job guidance', intent:'commercial', category:'career', location:'Tamil Nadu', language:'tanglish', page:'/career-support', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k040', phrase:'MERN stack course Tamil', intent:'commercial', category:'training', location:'Tamil Nadu', language:'tanglish', page:'/academy/mern-stack', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    // Location keywords
    { id:'k041', phrase:'mobile app development company Tiruppur', intent:'local', category:'mobile-app', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k042', phrase:'software company Tiruppur', intent:'local', category:'software', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k043', phrase:'mobile app development company Coimbatore', intent:'local', category:'mobile-app', location:'Coimbatore', language:'en', page:'/locations/coimbatore', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k044', phrase:'app developers Coimbatore', intent:'local', category:'mobile-app', location:'Coimbatore', language:'en', page:'/locations/coimbatore', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k045', phrase:'mobile app development company Erode', intent:'local', category:'mobile-app', location:'Erode', language:'en', page:'/locations/erode', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k046', phrase:'mobile app development Chennai', intent:'local', category:'mobile-app', location:'Chennai', language:'en', page:'/locations/chennai', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k047', phrase:'software development company Chennai', intent:'local', category:'software', location:'Chennai', language:'en', page:'/locations/chennai', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    // AI & web
    { id:'k048', phrase:'AI development company Tamil Nadu', intent:'commercial', category:'ai', location:'Tamil Nadu', language:'en', page:'/services/ai-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k049', phrase:'web development company Tamil Nadu', intent:'commercial', category:'web', location:'Tamil Nadu', language:'en', page:'/services/web-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k050', phrase:'business automation Tamil Nadu', intent:'commercial', category:'automation', location:'Tamil Nadu', language:'en', page:'/services/business-automation', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    // New service pages
    { id:'k051', phrase:'React Native development company India', intent:'commercial', category:'react-native', location:'India', language:'en', page:'/services/react-native-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k052', phrase:'cross platform app development India', intent:'commercial', category:'react-native', location:'India', language:'en', page:'/services/react-native-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k053', phrase:'hire React Native developers India', intent:'transactional', category:'react-native', location:'India', language:'en', page:'/services/react-native-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k054', phrase:'API integration services India', intent:'commercial', category:'api', location:'India', language:'en', page:'/services/api-integration', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k055', phrase:'REST API development company India', intent:'commercial', category:'api', location:'India', language:'en', page:'/services/api-integration', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k056', phrase:'SaaS development company India', intent:'commercial', category:'saas', location:'India', language:'en', page:'/services/saas-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k057', phrase:'build SaaS product India', intent:'transactional', category:'saas', location:'India', language:'en', page:'/services/saas-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k058', phrase:'SaaS startup development India', intent:'commercial', category:'saas', location:'India', language:'en', page:'/services/saas-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k062', phrase:'business app development company India', intent:'commercial', category:'business-app', location:'India', language:'en', page:'/services/business-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k063', phrase:'app for billing and inventory management', intent:'transactional', category:'business-app', location:'Tamil Nadu', language:'en', page:'/services/business-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k064', phrase:'field staff tracking app for my business', intent:'transactional', category:'business-app', location:'Tamil Nadu', language:'en', page:'/services/business-app-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k065', phrase:'digital transformation services for small business', intent:'commercial', category:'digital-transformation', location:'India', language:'en', page:'/services/digital-transformation', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k066', phrase:'move business operations online software', intent:'transactional', category:'digital-transformation', location:'Tamil Nadu', language:'en', page:'/services/digital-transformation', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k067', phrase:'MVP development company for startups India', intent:'commercial', category:'startup', location:'India', language:'en', page:'/services/startup-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k068', phrase:'startup technology partner for app development', intent:'commercial', category:'startup', location:'India', language:'en', page:'/services/startup-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    // International — United States
    { id:'k059', phrase:'mobile app development company India for US clients', intent:'commercial', category:'mobile-app', location:'United States', language:'en', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k060', phrase:'offshore mobile app developers India', intent:'commercial', category:'mobile-app', location:'United States', language:'en', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k061', phrase:'outsource app development to India', intent:'commercial', category:'mobile-app', location:'United States', language:'en', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k206', phrase:'hire app developers India affordable', intent:'transactional', category:'mobile-app', location:'United States', language:'en', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k207', phrase:'Indian software development company', intent:'commercial', category:'software', location:'United States', language:'en', page:'/services', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k208', phrase:'offshore software development company India', intent:'commercial', category:'software', location:'United States', language:'en', page:'/services/custom-software-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k209', phrase:'React Native developers India for hire', intent:'transactional', category:'react-native', location:'United States', language:'en', page:'/services/react-native-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k210', phrase:'outsource SaaS development India', intent:'commercial', category:'saas', location:'United States', language:'en', page:'/services/saas-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    // International — United Kingdom
    { id:'k211', phrase:'mobile app developers India UK', intent:'commercial', category:'mobile-app', location:'United Kingdom', language:'en', page:'/services/mobile-app-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k212', phrase:'outsource app development India UK', intent:'commercial', category:'mobile-app', location:'United Kingdom', language:'en', page:'/services/mobile-app-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k069', phrase:'Indian software company UK clients', intent:'commercial', category:'software', location:'United Kingdom', language:'en', page:'/services', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    // International — UAE
    { id:'k070', phrase:'mobile app development company India UAE', intent:'commercial', category:'mobile-app', location:'UAE', language:'en', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k071', phrase:'IT outsourcing India UAE', intent:'commercial', category:'software', location:'UAE', language:'en', page:'/services', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k072', phrase:'software development company India Dubai', intent:'commercial', category:'software', location:'UAE', language:'en', page:'/services/custom-software-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k073', phrase:'hire developers from India UAE', intent:'transactional', category:'mobile-app', location:'UAE', language:'en', page:'/services/mobile-app-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    // International — Singapore
    { id:'k074', phrase:'mobile app development company India Singapore', intent:'commercial', category:'mobile-app', location:'Singapore', language:'en', page:'/services/mobile-app-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k075', phrase:'IT outsourcing India Singapore', intent:'commercial', category:'software', location:'Singapore', language:'en', page:'/services', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    // International — Canada
    { id:'k076', phrase:'Indian mobile app developers for Canadian startups', intent:'commercial', category:'mobile-app', location:'Canada', language:'en', page:'/services/mobile-app-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k077', phrase:'outsource software development India Canada', intent:'commercial', category:'software', location:'Canada', language:'en', page:'/services/custom-software-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    // International — Australia
    { id:'k078', phrase:'mobile app development company India Australia', intent:'commercial', category:'mobile-app', location:'Australia', language:'en', page:'/services/mobile-app-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k079', phrase:'hire software developers India Australia', intent:'transactional', category:'software', location:'Australia', language:'en', page:'/services', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    // India-wide (beyond Tamil Nadu)
    { id:'k080', phrase:'mobile app development company India', intent:'commercial', category:'mobile-app', location:'India', language:'en', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k081', phrase:'Android app development company India', intent:'commercial', category:'android', location:'India', language:'en', page:'/services/android-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k082', phrase:'custom software development company India', intent:'commercial', category:'software', location:'India', language:'en', page:'/services/custom-software-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k083', phrase:'AI development company India', intent:'commercial', category:'ai', location:'India', language:'en', page:'/services/ai-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k084', phrase:'web development company India', intent:'commercial', category:'web', location:'India', language:'en', page:'/services/web-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k085', phrase:'IT company Tamil Nadu', intent:'commercial', category:'general', location:'Tamil Nadu', language:'en', page:'/', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    // Problem-based searches
    { id:'k086', phrase:'how much does it cost to build an app in India', intent:'informational', category:'mobile-app', location:'India', language:'en', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k087', phrase:'how to find a reliable app developer in India', intent:'informational', category:'mobile-app', location:'India', language:'en', page:'/services/mobile-app-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k088', phrase:'what is the difference between React Native and native app', intent:'informational', category:'react-native', location:'India', language:'en', page:'/services/react-native-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k089', phrase:'how to automate my business processes', intent:'informational', category:'automation', location:'India', language:'en', page:'/services/business-automation', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k090', phrase:'should I build an Android or iOS app first', intent:'informational', category:'mobile-app', location:'India', language:'en', page:'/services/mobile-app-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k091', phrase:'how to build a startup app with limited budget', intent:'informational', category:'mobile-app', location:'India', language:'en', page:'/services/mobile-app-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k092', phrase:'benefits of custom software over ready made software', intent:'informational', category:'software', location:'India', language:'en', page:'/services/custom-software-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k093', phrase:'how AI can help my small business', intent:'informational', category:'ai', location:'India', language:'en', page:'/services/ai-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    // Brand + service combos
    { id:'k094', phrase:'INMY Solutions mobile app development', intent:'navigational', category:'brand', location:'India', language:'en', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k095', phrase:'INMY Solutions software company', intent:'navigational', category:'brand', location:'India', language:'en', page:'/', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k096', phrase:'INMY Solutions AI development', intent:'navigational', category:'brand', location:'India', language:'en', page:'/services/ai-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k097', phrase:'INMY Solutions Tiruppur', intent:'navigational', category:'brand', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k098', phrase:'INMY Solutions Academy', intent:'navigational', category:'brand', location:'Tamil Nadu', language:'en', page:'/academy', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k099', phrase:'INMY', intent:'navigational', category:'brand', location:'India', language:'en', page:'/', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k100', phrase:'INMY Solutions', intent:'navigational', category:'brand', location:'India', language:'en', page:'/', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },

    // ── Keyword expansion batch 2 — added 2026-12-12 ──────────────────────────────
    // All new entries. Existing k001–k100 are preserved above. No existing keyword removed.
    // Modifiers (best, top, professional, trusted, affordable) are search-intent classifiers only;
    // they are not inserted into page metadata as factual claims.

    // Mobile app — Tiruppur local
    { id:'k101', phrase:'app developers tiruppur', intent:'local', category:'mobile-app', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k102', phrase:'custom mobile app development tiruppur', intent:'local', category:'mobile-app', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k103', phrase:'affordable app development company tiruppur', intent:'local', category:'mobile-app', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k104', phrase:'android app development tiruppur', intent:'local', category:'android', location:'Tiruppur', language:'en', page:'/services/android-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k105', phrase:'business app developers tiruppur', intent:'local', category:'business-app', location:'Tiruppur', language:'en', page:'/services/business-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k106', phrase:'top app development company tiruppur', intent:'local', category:'mobile-app', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k107', phrase:'react native developers tiruppur', intent:'local', category:'react-native', location:'Tiruppur', language:'en', page:'/services/react-native-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },

    // Mobile app — Tamil Nadu
    { id:'k108', phrase:'best mobile app development company tamil nadu', intent:'commercial', category:'mobile-app', location:'Tamil Nadu', language:'en', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k109', phrase:'top mobile app developers tamil nadu', intent:'commercial', category:'mobile-app', location:'Tamil Nadu', language:'en', page:'/services/mobile-app-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k110', phrase:'affordable mobile app development tamil nadu', intent:'commercial', category:'mobile-app', location:'Tamil Nadu', language:'en', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k111', phrase:'android app development company tamil nadu', intent:'commercial', category:'android', location:'Tamil Nadu', language:'en', page:'/services/android-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k112', phrase:'ios app development company tamil nadu', intent:'commercial', category:'ios', location:'Tamil Nadu', language:'en', page:'/services/ios-app-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k113', phrase:'custom business app development tamil nadu', intent:'commercial', category:'business-app', location:'Tamil Nadu', language:'en', page:'/services/business-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k114', phrase:'trusted app development company tamil nadu', intent:'commercial', category:'mobile-app', location:'Tamil Nadu', language:'en', page:'/services/mobile-app-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k115', phrase:'startup app development company tamil nadu', intent:'commercial', category:'startup', location:'Tamil Nadu', language:'en', page:'/services/startup-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },

    // Mobile app — India national
    { id:'k116', phrase:'best mobile app development company india', intent:'commercial', category:'mobile-app', location:'India', language:'en', page:'/locations/india', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k117', phrase:'top mobile app development agency india', intent:'commercial', category:'mobile-app', location:'India', language:'en', page:'/locations/india', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k118', phrase:'affordable custom app development india', intent:'commercial', category:'mobile-app', location:'India', language:'en', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k119', phrase:'trusted android and ios app developers india', intent:'commercial', category:'mobile-app', location:'India', language:'en', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k120', phrase:'startup mobile app development experts india', intent:'commercial', category:'startup', location:'India', language:'en', page:'/services/startup-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k121', phrase:'mobile app development services for startups india', intent:'commercial', category:'startup', location:'India', language:'en', page:'/services/startup-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k122', phrase:'end-to-end mobile application development services', intent:'commercial', category:'mobile-app', location:'India', language:'en', page:'/services/mobile-app-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },

    // Software development — Tiruppur
    { id:'k123', phrase:'best software company tiruppur', intent:'local', category:'software', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k124', phrase:'top software development company tiruppur', intent:'local', category:'software', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k125', phrase:'affordable software development tiruppur', intent:'local', category:'software', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k126', phrase:'custom software development company tiruppur', intent:'local', category:'software', location:'Tiruppur', language:'en', page:'/services/custom-software-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k127', phrase:'software developers tiruppur', intent:'local', category:'software', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },

    // Software development — Tamil Nadu
    { id:'k128', phrase:'best software development company tamil nadu', intent:'commercial', category:'software', location:'Tamil Nadu', language:'en', page:'/locations/tamil-nadu', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k129', phrase:'leading software company tamil nadu', intent:'commercial', category:'software', location:'Tamil Nadu', language:'en', page:'/locations/tamil-nadu', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k130', phrase:'mern stack developers tamil nadu', intent:'commercial', category:'web', location:'Tamil Nadu', language:'en', page:'/services/web-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },

    // Software development — India
    { id:'k131', phrase:'best software development company india', intent:'commercial', category:'software', location:'India', language:'en', page:'/locations/india', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k132', phrase:'affordable custom software development india', intent:'commercial', category:'software', location:'India', language:'en', page:'/services/custom-software-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k133', phrase:'reliable software development partner india', intent:'commercial', category:'software', location:'India', language:'en', page:'/services/custom-software-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k134', phrase:'scalable software development solutions india', intent:'commercial', category:'software', location:'India', language:'en', page:'/services/custom-software-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k135', phrase:'dedicated software development team india', intent:'commercial', category:'software', location:'India', language:'en', page:'/contact', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },

    // Web development — Tiruppur
    { id:'k136', phrase:'website development company tiruppur', intent:'local', category:'web', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k137', phrase:'best website development company tiruppur', intent:'local', category:'web', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k138', phrase:'affordable website development tiruppur', intent:'local', category:'web', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },

    // Web development — Tamil Nadu
    { id:'k139', phrase:'best web development company tamil nadu', intent:'commercial', category:'web', location:'Tamil Nadu', language:'en', page:'/services/web-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k140', phrase:'react web development company tamil nadu', intent:'commercial', category:'web', location:'Tamil Nadu', language:'en', page:'/services/web-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k141', phrase:'mern stack development company tamil nadu', intent:'commercial', category:'web', location:'Tamil Nadu', language:'en', page:'/services/web-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k142', phrase:'affordable website development tamil nadu', intent:'commercial', category:'web', location:'Tamil Nadu', language:'en', page:'/services/web-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },

    // Web development — India
    { id:'k143', phrase:'best web development company india', intent:'commercial', category:'web', location:'India', language:'en', page:'/locations/india', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k144', phrase:'custom web application development india', intent:'commercial', category:'web', location:'India', language:'en', page:'/services/web-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k145', phrase:'experienced mern stack development agency india', intent:'commercial', category:'web', location:'India', language:'en', page:'/services/web-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k146', phrase:'ecommerce website development india', intent:'commercial', category:'ecommerce', location:'India', language:'en', page:'/services/ecommerce-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },

    // AI & automation — Tamil Nadu
    { id:'k147', phrase:'best ai development company tamil nadu', intent:'commercial', category:'ai', location:'Tamil Nadu', language:'en', page:'/services/ai-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k148', phrase:'ai chatbot development tamil nadu', intent:'commercial', category:'ai', location:'Tamil Nadu', language:'en', page:'/services/ai-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k149', phrase:'workflow automation company tamil nadu', intent:'commercial', category:'automation', location:'Tamil Nadu', language:'en', page:'/services/business-automation', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },

    // AI & automation — India
    { id:'k150', phrase:'best ai development company india', intent:'commercial', category:'ai', location:'India', language:'en', page:'/services/ai-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k151', phrase:'custom ai application development india', intent:'commercial', category:'ai', location:'India', language:'en', page:'/services/ai-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k152', phrase:'expert ai integration services india', intent:'commercial', category:'ai', location:'India', language:'en', page:'/services/ai-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k153', phrase:'affordable ai solutions for small businesses india', intent:'commercial', category:'ai', location:'India', language:'en', page:'/services/ai-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k154', phrase:'ai chatbot development experts india', intent:'commercial', category:'ai', location:'India', language:'en', page:'/services/ai-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k155', phrase:'machine learning development services india', intent:'commercial', category:'ai', location:'India', language:'en', page:'/services/ai-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k156', phrase:'business process automation for sme india', intent:'commercial', category:'automation', location:'India', language:'en', page:'/services/business-automation', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },

    // AI — informational
    { id:'k157', phrase:'benefits of business automation for small businesses', intent:'informational', category:'automation', location:'India', language:'en', page:'/blog/how-business-automation-saves-time', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k158', phrase:'ai for textile business india', intent:'informational', category:'ai', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },

    // SaaS
    { id:'k159', phrase:'best saas development company india', intent:'commercial', category:'saas', location:'India', language:'en', page:'/services/saas-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k160', phrase:'custom saas product development india', intent:'commercial', category:'saas', location:'India', language:'en', page:'/services/saas-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k161', phrase:'multi-tenant saas development company india', intent:'commercial', category:'saas', location:'India', language:'en', page:'/services/saas-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k162', phrase:'affordable saas development india', intent:'commercial', category:'saas', location:'India', language:'en', page:'/services/saas-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k163', phrase:'saas development for startups india', intent:'commercial', category:'saas', location:'India', language:'en', page:'/blog/saas-development-guide-for-founders', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },

    // Startup & MVP
    { id:'k164', phrase:'top mvp development company india', intent:'commercial', category:'startup', location:'India', language:'en', page:'/services/startup-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k165', phrase:'affordable mvp development services india', intent:'commercial', category:'startup', location:'India', language:'en', page:'/services/startup-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k166', phrase:'startup software development company india', intent:'commercial', category:'startup', location:'India', language:'en', page:'/services/startup-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k167', phrase:'trusted it partner for startups india', intent:'commercial', category:'startup', location:'India', language:'en', page:'/services/startup-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },

    // API
    { id:'k168', phrase:'custom api development experts india', intent:'commercial', category:'api', location:'India', language:'en', page:'/services/api-integration', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k169', phrase:'third party api integration services india', intent:'commercial', category:'api', location:'India', language:'en', page:'/services/api-integration', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k170', phrase:'payment gateway integration india', intent:'transactional', category:'api', location:'India', language:'en', page:'/services/api-integration', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },

    // IT solutions — Tiruppur
    { id:'k171', phrase:'it solutions company tiruppur', intent:'local', category:'it-solutions', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k172', phrase:'best it solutions company tiruppur', intent:'local', category:'it-solutions', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k173', phrase:'professional it services tiruppur', intent:'local', category:'it-solutions', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k174', phrase:'trusted it solutions provider tiruppur', intent:'local', category:'it-solutions', location:'Tiruppur', language:'en', page:'/locations/tiruppur', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },

    // Academy
    { id:'k175', phrase:'best it training institute tamil nadu', intent:'commercial', category:'training', location:'Tamil Nadu', language:'en', page:'/academy', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k176', phrase:'practical mern stack training tamil nadu', intent:'commercial', category:'training', location:'Tamil Nadu', language:'en', page:'/academy/mern-stack', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k177', phrase:'industry oriented it training tamil nadu', intent:'commercial', category:'training', location:'Tamil Nadu', language:'en', page:'/academy', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k178', phrase:'mern stack training with placement', intent:'commercial', category:'training', location:'Tamil Nadu', language:'en', page:'/academy/mern-stack', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k179', phrase:'college placement training programme tamil nadu', intent:'commercial', category:'training', location:'Tamil Nadu', language:'en', page:'/academy', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k180', phrase:'software internship opportunities tamil nadu', intent:'commercial', category:'internship', location:'Tamil Nadu', language:'en', page:'/academy/internship', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k181', phrase:'software engineering internship with certificate', intent:'commercial', category:'internship', location:'Tamil Nadu', language:'en', page:'/academy/internship', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k182', phrase:'work from home internship tamil nadu', intent:'commercial', category:'internship', location:'Tamil Nadu', language:'en', page:'/academy/internship', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },

    // Career
    { id:'k183', phrase:'professional it career guidance tamil nadu', intent:'commercial', category:'career', location:'Tamil Nadu', language:'en', page:'/career-support', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k184', phrase:'best fresher placement assistance tamil nadu', intent:'commercial', category:'career', location:'Tamil Nadu', language:'en', page:'/career-support', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k185', phrase:'it job preparation for freshers', intent:'commercial', category:'career', location:'India', language:'en', page:'/career-support', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k186', phrase:'practical interview preparation for developers', intent:'commercial', category:'career', location:'India', language:'en', page:'/career-support', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k187', phrase:'software career guidance tiruppur', intent:'local', category:'career', location:'Tiruppur', language:'en', page:'/career-support', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },

    // Tanglish & voice — new additions
    { id:'k188', phrase:'tiruppur la best software company', intent:'local', category:'software', location:'Tiruppur', language:'tanglish', page:'/locations/tiruppur', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k189', phrase:'nalla app development company', intent:'commercial', category:'mobile-app', location:'Tamil Nadu', language:'tanglish', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k190', phrase:'affordable ah app develop panna', intent:'transactional', category:'mobile-app', location:'Tamil Nadu', language:'tanglish', page:'/services/mobile-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k191', phrase:'business ku professional website venum', intent:'transactional', category:'web', location:'Tamil Nadu', language:'tanglish', page:'/services/web-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k192', phrase:'company ku custom software venum', intent:'transactional', category:'software', location:'Tamil Nadu', language:'tanglish', page:'/services/custom-software-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k193', phrase:'ai automation company venum', intent:'transactional', category:'ai', location:'Tamil Nadu', language:'tanglish', page:'/services/ai-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k194', phrase:'business automation panna company', intent:'transactional', category:'automation', location:'Tamil Nadu', language:'tanglish', page:'/services/business-automation', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k195', phrase:'business ku ai solution venum', intent:'transactional', category:'ai', location:'Tamil Nadu', language:'tanglish', page:'/services/ai-development', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k196', phrase:'business process digitize panna', intent:'transactional', category:'digital-transformation', location:'Tamil Nadu', language:'tanglish', page:'/services/digital-transformation', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k197', phrase:'professional training institute tiruppur', intent:'local', category:'training', location:'Tiruppur', language:'en', page:'/academy', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k198', phrase:'best software training institute near me', intent:'local', category:'training', location:'Tamil Nadu', language:'en', page:'/academy', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k199', phrase:'software internship wfh tiruppur', intent:'local', category:'internship', location:'Tiruppur', language:'en', page:'/academy/internship', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k200', phrase:'how much does it cost to build a website india', intent:'informational', category:'web', location:'India', language:'en', page:'/blog/mern-stack-explained-for-business-owners', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k201', phrase:'android vs ios which to build first', intent:'informational', category:'mobile-app', location:'India', language:'en', page:'/blog/react-native-vs-native-app-development', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k202', phrase:'when to build custom software vs use off the shelf', intent:'informational', category:'software', location:'India', language:'en', page:'/blog/why-startups-need-custom-software', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k203', phrase:'how to find the right software development partner', intent:'informational', category:'software', location:'India', language:'en', page:'/blog/how-to-choose-a-software-development-company', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k204', phrase:'payment gateway integration services india', intent:'transactional', category:'api', location:'India', language:'en', page:'/services/api-integration', priority:'high', source:'seed', verified:false, createdAt: new Date().toISOString() },
    { id:'k205', phrase:'how much does ai development cost in india', intent:'informational', category:'ai', location:'India', language:'en', page:'/blog/how-ai-is-transforming-small-businesses', priority:'medium', source:'seed', verified:false, createdAt: new Date().toISOString() },
    // ── End keyword expansion batch 2 ─────────────────────────────────────────────
  ],

  // Module 7 — Content Opportunity Scoring
  contentOpportunities: [
    { id:'co001', title:'How to build a mobile app for your business in Tamil Nadu', page:'/services/mobile-app-development', searchRelevance:9, businessRelevance:10, demandEvidence:'medium', competition:'medium', conversionPotential:9, contentUniqueness:8, existingCoverage:'partial', totalScore:0, status:'pending', source:'ai-suggestion', createdAt: new Date().toISOString() },
    { id:'co002', title:'MERN Stack vs Full Stack: Which training should you choose?', page:'/academy/mern-stack', searchRelevance:8, businessRelevance:9, demandEvidence:'low', competition:'low', conversionPotential:7, contentUniqueness:9, existingCoverage:'none', totalScore:0, status:'pending', source:'ai-suggestion', createdAt: new Date().toISOString() },
    { id:'co003', title:'App development cost in India 2026: What businesses need to know', page:'/services/mobile-app-development', searchRelevance:9, businessRelevance:8, demandEvidence:'medium', competition:'high', conversionPotential:9, contentUniqueness:7, existingCoverage:'none', totalScore:0, status:'pending', source:'ai-suggestion', createdAt: new Date().toISOString() },
    { id:'co004', title:'How to prepare your resume as a software engineering fresher', page:'/career-support', searchRelevance:8, businessRelevance:8, demandEvidence:'medium', competition:'high', conversionPotential:7, contentUniqueness:7, existingCoverage:'none', totalScore:0, status:'pending', source:'ai-suggestion', createdAt: new Date().toISOString() },
    { id:'co005', title:'Android vs iOS: Which platform should your business app target first?', page:'/services/mobile-app-development', searchRelevance:9, businessRelevance:9, demandEvidence:'medium', competition:'medium', conversionPotential:8, contentUniqueness:8, existingCoverage:'none', totalScore:0, status:'pending', source:'ai-suggestion', createdAt: new Date().toISOString() },
    { id:'co006', title:'What is business automation and how can it help your company?', page:'/services/business-automation', searchRelevance:8, businessRelevance:9, demandEvidence:'low', competition:'medium', conversionPotential:8, contentUniqueness:8, existingCoverage:'none', totalScore:0, status:'pending', source:'ai-suggestion', createdAt: new Date().toISOString() },
    { id:'co007', title:'Tiruppur textile businesses: How software can improve your operations', page:'/locations/tiruppur', searchRelevance:7, businessRelevance:10, demandEvidence:'low', competition:'low', conversionPotential:9, contentUniqueness:10, existingCoverage:'partial', totalScore:0, status:'pending', source:'ai-suggestion', createdAt: new Date().toISOString() },
    { id:'co008', title:'WFH internship guide for engineering students in Tamil Nadu', page:'/academy/internship', searchRelevance:8, businessRelevance:9, demandEvidence:'medium', competition:'low', conversionPotential:8, contentUniqueness:9, existingCoverage:'partial', totalScore:0, status:'pending', source:'ai-suggestion', createdAt: new Date().toISOString() },
    // International opportunities
    { id:'co009', title:'Why Indian mobile app developers are ideal for US startups', page:'/services/mobile-app-development', searchRelevance:8, businessRelevance:9, demandEvidence:'medium', competition:'high', conversionPotential:9, contentUniqueness:7, existingCoverage:'none', totalScore:0, status:'pending', source:'ai-suggestion', createdAt: new Date().toISOString() },
    { id:'co010', title:'React Native vs Native: Which is right for your business app?', page:'/services/react-native-development', searchRelevance:9, businessRelevance:9, demandEvidence:'medium', competition:'high', conversionPotential:8, contentUniqueness:7, existingCoverage:'none', totalScore:0, status:'pending', source:'ai-suggestion', createdAt: new Date().toISOString() },
    { id:'co011', title:'How to build a SaaS product: Step-by-step guide for Indian startups', page:'/services/saas-development', searchRelevance:8, businessRelevance:9, demandEvidence:'medium', competition:'medium', conversionPotential:9, contentUniqueness:8, existingCoverage:'none', totalScore:0, status:'pending', source:'ai-suggestion', createdAt: new Date().toISOString() },
    { id:'co012', title:'API integration guide: Connect your business tools in one platform', page:'/services/api-integration', searchRelevance:7, businessRelevance:9, demandEvidence:'low', competition:'medium', conversionPotential:8, contentUniqueness:8, existingCoverage:'none', totalScore:0, status:'pending', source:'ai-suggestion', createdAt: new Date().toISOString() },
  ],

  // Module 8 — Weekly SEO plan
  weeklyPlan: {
    weekOf: new Date().toISOString().slice(0, 10),
    generatedBy: 'system-seed',
    tasks: [
      { id:'t001', priority:'critical', module:'Technical SEO', action:'Submit sitemap.xml in Google Search Console and request indexing for homepage', status:'pending', dueDate: new Date().toISOString().slice(0, 10) },
      { id:'t002', priority:'critical', module:'Technical SEO', action:'Update SITE_URL in Render backend environment to https://inmy-frontend-wcbw.vercel.app', status:'pending', dueDate: new Date().toISOString().slice(0, 10) },
      { id:'t003', priority:'high', module:'Local SEO', action:'Add website link to Instagram profile (instagram.com/inmy.solutions)', status:'pending', dueDate: new Date().toISOString().slice(0, 10) },
      { id:'t004', priority:'high', module:'Local SEO', action:'Add website link to LinkedIn profile', status:'pending', dueDate: new Date().toISOString().slice(0, 10) },
      { id:'t005', priority:'high', module:'Google Business Profile', action:'Verify Google Business Profile and add website URL, services, and business hours', status:'pending', dueDate: new Date().toISOString().slice(0, 10) },
      { id:'t006', priority:'medium', module:'Content SEO', action:'Create og-image.png (1200x630px) with INMY logo for social media previews', status:'pending', dueDate: new Date().toISOString().slice(0, 10) },
      { id:'t007', priority:'medium', module:'Keyword Research', action:'Open Google Keyword Planner and verify search volumes for top 10 seed keywords', status:'pending', dueDate: new Date().toISOString().slice(0, 10) },
      { id:'t008', priority:'medium', module:'Content SEO', action:'Write first blog article: App development cost in India 2026 (opportunity co003)', status:'pending', dueDate: new Date().toISOString().slice(0, 10) },
      { id:'t009', priority:'low', module:'Analytics', action:'Set up Google Analytics 4 property and add tracking to frontend', status:'pending', dueDate: new Date().toISOString().slice(0, 10) },
      { id:'t010', priority:'low', module:'Technical SEO', action:'Register site on Bing Webmaster Tools at bing.com/webmasters', status:'pending', dueDate: new Date().toISOString().slice(0, 10) },
      { id:'t011', priority:'medium', module:'International SEO', action:'Add hreflang en + x-default annotations — DONE in SeoManager (verify in production)', status:'pending', dueDate: new Date().toISOString().slice(0, 10) },
      { id:'t012', priority:'medium', module:'International SEO', action:'Research and validate top 3 international markets (US, UAE, Singapore) using Search Console once indexed', status:'pending', dueDate: new Date().toISOString().slice(0, 10) },
      { id:'t013', priority:'medium', module:'Service Pages', action:'Verify new service pages live: /services/react-native-development, /services/api-integration, /services/saas-development', status:'pending', dueDate: new Date().toISOString().slice(0, 10) },
      { id:'t014', priority:'high', module:'Content SEO', action:'Write: Why Indian mobile app developers are ideal for international clients (opportunity co009)', status:'pending', dueDate: new Date().toISOString().slice(0, 10) },
      { id:'t015', priority:'medium', module:'Brand Authority', action:'Create YouTube channel for INMY Solutions and upload first project walkthrough video', status:'pending', dueDate: new Date().toISOString().slice(0, 10) },
    ],
    note: 'This plan was generated by INMY IntentMesh. All tasks require human review before action. Verify data with Google Search Console before making decisions.',
  },

  // Module 9 — Technical SEO health snapshot
  technicalHealth: {
    lastChecked: new Date().toISOString(),
    items: [
      { id:'th001', check:'Homepage returns HTTP 200', status:'pass', detail:'Verified live', verified:true },
      { id:'th002', check:'robots.txt accessible and correct', status:'pass', detail:'Allow: / — no crawl blocks', verified:true },
      { id:'th003', check:'sitemap.xml accessible (HTTP 200)', status:'pass', detail:'26 URLs listed', verified:true },
      { id:'th004', check:'sitemap.xml domain matches verified property', status:'warning', detail:'Re-submit sitemap in Search Console after removing old version', verified:false },
      { id:'th005', check:'Google Search Console property verified', status:'warning', detail:'GSC HTML file is live — verification step must be completed in Search Console UI', verified:false },
      { id:'th006', check:'Canonical tags present on all pages', status:'pass', detail:'SeoManager sets canonical on every route change', verified:true },
      { id:'th007', check:'meta robots: index, follow on public pages', status:'pass', detail:'Set via SeoManager and static head', verified:true },
      { id:'th008', check:'Homepage has crawlable H1 and body content', status:'pass', detail:'Static HTML fallback in index.html — Google can read without JS', verified:true },
      { id:'th009', check:'Organization JSON-LD with Udyam registration', status:'pass', detail:'UDYAM-TN-28-0239662 in structured data', verified:true },
      { id:'th010', check:'404 page configured', status:'pass', detail:'NotFoundPage returns for unknown routes', verified:true },
      { id:'th011', check:'og:image meta tag present', status:'warning', detail:'og-image.png needs to be created and placed in /public/', verified:false },
      { id:'th012', check:'No duplicate page titles', status:'pass', detail:'All 26 routes have unique titles', verified:true },
      { id:'th013', check:'Internal links crawlable', status:'pass', detail:'All service, location, academy links in static fallback HTML', verified:true },
      { id:'th014', check:'Backend SITE_URL correct', status:'warning', detail:'Must update SITE_URL in Render dashboard to Vercel URL', verified:false },
      { id:'th015', check:'Google Analytics 4 integration', status:'action-required', detail:'Not yet set up — add GA4 measurement ID to frontend', verified:false },
      { id:'th016', check:'hreflang en + x-default annotations', status:'pass', detail:'Injected on every route via SeoManager — verified in code', verified:true },
      { id:'th017', check:'geo meta tags (geo.region, geo.position)', status:'pass', detail:'IN-TN, 11.1085;77.3411 set on all pages', verified:true },
      { id:'th018', check:'availableLanguage in Organization schema', status:'pass', detail:'English, Tamil, Hindi declared in JSON-LD', verified:true },
      { id:'th019', check:'International areaServed in Organization schema', status:'pass', detail:'US, UK, UAE, Canada, Australia, Singapore added', verified:true },
      { id:'th020', check:'New service pages accessible (React Native, API, SaaS)', status:'warning', detail:'Pages exist in code — verify HTTP 200 on all three after deployment', verified:false },
    ],
  },
};

// ── IntentMesh storage helpers ─────────────────────────────────────────────────

async function getIntentMesh() {
  return storage.getIntentMesh();
}

async function saveIntentMesh(data) {
  return storage.saveIntentMesh(data);
}

function readLocalIM() {
  // Not used directly — delegated to storage adapter
  return { intentmesh: INTENTMESH_DEFAULTS };
}

function writeLocalIM(_data) {
  // Not used directly — delegated to storage adapter
}

// ── IntentMesh API routes ──────────────────────────────────────────────────────

// GET full IntentMesh state (admin only)
app.get('/api/intentmesh', requireAdmin, async (_req, res) => {
  const data = await getIntentMesh();
  res.json({ ok: true, data });
});

// GET keywords
app.get('/api/intentmesh/keywords', requireAdmin, async (_req, res) => {
  const data = await getIntentMesh();
  res.json({ ok: true, keywords: data.keywords || [] });
});

// POST — add or update keyword
app.post('/api/intentmesh/keywords', requireAdmin, async (req, res) => {
  const data = await getIntentMesh();
  const existing = data.keywords || [];
  const body = req.body || {};
  const id = body.id || `k${Date.now().toString(36)}`;
  const keyword = {
    id,
    phrase: body.phrase || '',
    intent: body.intent || 'informational',
    category: body.category || 'general',
    location: body.location || 'Tamil Nadu',
    language: body.language || 'en',
    page: body.page || '/',
    priority: body.priority || 'medium',
    source: body.source || 'manual',
    verified: body.verified || false,
    searchVolume: body.searchVolume || null,
    difficulty: body.difficulty || null,
    notes: body.notes || '',
    createdAt: body.createdAt || new Date().toISOString(),
  };
  const idx = existing.findIndex(k => k.id === id);
  if (idx >= 0) existing[idx] = { ...existing[idx], ...keyword };
  else existing.unshift(keyword);
  await saveIntentMesh({ keywords: existing });
  res.status(201).json({ ok: true, keyword });
});

// DELETE keyword
app.delete('/api/intentmesh/keywords/:id', requireAdmin, async (req, res) => {
  const data = await getIntentMesh();
  const keywords = (data.keywords || []).filter(k => k.id !== req.params.id);
  await saveIntentMesh({ keywords });
  res.json({ ok: true });
});

// GET content opportunities
app.get('/api/intentmesh/opportunities', requireAdmin, async (_req, res) => {
  const data = await getIntentMesh();
  const opportunities = (data.contentOpportunities || []).map(op => ({
    ...op,
    totalScore: Math.round(
      (op.searchRelevance + op.businessRelevance + op.conversionPotential + op.contentUniqueness) / 4 * 10
    ) / 10,
  }));
  res.json({ ok: true, opportunities });
});

// PATCH opportunity status
app.patch('/api/intentmesh/opportunities/:id', requireAdmin, async (req, res) => {
  const data = await getIntentMesh();
  const ops = data.contentOpportunities || [];
  const idx = ops.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  ops[idx] = { ...ops[idx], ...req.body, id: req.params.id };
  await saveIntentMesh({ contentOpportunities: ops });
  res.json({ ok: true, opportunity: ops[idx] });
});

// POST — add content opportunity
app.post('/api/intentmesh/opportunities', requireAdmin, async (req, res) => {
  const data = await getIntentMesh();
  const ops = data.contentOpportunities || [];
  const body = req.body || {};
  const op = {
    id: `co${Date.now().toString(36)}`,
    title: body.title || '',
    page: body.page || '/',
    searchRelevance: Number(body.searchRelevance) || 5,
    businessRelevance: Number(body.businessRelevance) || 5,
    demandEvidence: body.demandEvidence || 'low',
    competition: body.competition || 'medium',
    conversionPotential: Number(body.conversionPotential) || 5,
    contentUniqueness: Number(body.contentUniqueness) || 5,
    existingCoverage: body.existingCoverage || 'none',
    totalScore: 0,
    status: 'pending',
    source: body.source || 'manual',
    createdAt: new Date().toISOString(),
  };
  op.totalScore = Math.round(
    (op.searchRelevance + op.businessRelevance + op.conversionPotential + op.contentUniqueness) / 4 * 10
  ) / 10;
  ops.unshift(op);
  await saveIntentMesh({ contentOpportunities: ops });
  res.status(201).json({ ok: true, opportunity: op });
});

// GET weekly plan
app.get('/api/intentmesh/weekly-plan', requireAdmin, async (_req, res) => {
  const data = await getIntentMesh();
  res.json({ ok: true, weeklyPlan: data.weeklyPlan || INTENTMESH_DEFAULTS.weeklyPlan });
});

// PATCH weekly plan task status
app.patch('/api/intentmesh/weekly-plan/:taskId', requireAdmin, async (req, res) => {
  const data = await getIntentMesh();
  const plan = data.weeklyPlan || INTENTMESH_DEFAULTS.weeklyPlan;
  const tasks = plan.tasks || [];
  const idx = tasks.findIndex(t => t.id === req.params.taskId);
  if (idx === -1) return res.status(404).json({ error: 'Task not found' });
  tasks[idx] = { ...tasks[idx], status: req.body.status || tasks[idx].status };
  plan.tasks = tasks;
  await saveIntentMesh({ weeklyPlan: plan });
  res.json({ ok: true, task: tasks[idx] });
});

// GET technical health
app.get('/api/intentmesh/technical-health', requireAdmin, async (_req, res) => {
  const data = await getIntentMesh();
  res.json({ ok: true, technicalHealth: data.technicalHealth || INTENTMESH_DEFAULTS.technicalHealth });
});

// PATCH technical health item
app.patch('/api/intentmesh/technical-health/:itemId', requireAdmin, async (req, res) => {
  const data = await getIntentMesh();
  const health = data.technicalHealth || INTENTMESH_DEFAULTS.technicalHealth;
  const items = health.items || [];
  const idx = items.findIndex(i => i.id === req.params.itemId);
  if (idx === -1) return res.status(404).json({ error: 'Item not found' });
  items[idx] = { ...items[idx], ...req.body, id: req.params.itemId };
  health.items = items;
  health.lastChecked = new Date().toISOString();
  await saveIntentMesh({ technicalHealth: health });
  res.json({ ok: true, item: items[idx] });
});

// POST — record competitor research note (Module 4)
app.post('/api/intentmesh/competitor-notes', requireAdmin, async (req, res) => {
  const data = await getIntentMesh();
  const notes = data.competitorNotes || [];
  const note = {
    id: `cn${Date.now().toString(36)}`,
    competitor: req.body.competitor || '',
    finding: req.body.finding || '',
    opportunity: req.body.opportunity || '',
    source: req.body.source || 'manual',
    createdAt: new Date().toISOString(),
  };
  notes.unshift(note);
  await saveIntentMesh({ competitorNotes: notes });
  res.status(201).json({ ok: true, note });
});

app.get('/api/intentmesh/competitor-notes', requireAdmin, async (_req, res) => {
  const data = await getIntentMesh();
  res.json({ ok: true, competitorNotes: data.competitorNotes || [] });
});
