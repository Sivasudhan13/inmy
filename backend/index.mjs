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
    '/our-work': {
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
    '/services/software-development': {
      title: 'Custom Software Development Company — Tamil Nadu, India | INMY Solutions',
      description:
        'INMY Solutions delivers custom software for startups and businesses in Tamil Nadu. SaaS platforms, business management software, and enterprise solutions.',
      keywords:
        'custom software development Tamil Nadu, software company Tiruppur, software development Coimbatore, business software development India, SaaS development Tamil Nadu',
    },
    '/services/ai-solutions': {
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
  '/services/software-development': '0.9',
  '/services/ai-solutions': '0.9',
  '/services/business-automation': '0.85',
  '/services/ecommerce-development': '0.85',
  '/locations/tiruppur': '0.88',
  '/locations/coimbatore': '0.85',
  '/locations/erode': '0.82',
  '/locations/chennai': '0.82',
  '/industries': '0.82',
  '/our-work': '0.82',
  '/about': '0.8',
  '/contact': '0.85',
  '/careers': '0.8',
  '/academy/mern-stack': '0.78',
  '/academy/full-stack': '0.78',
  '/academy/internship': '0.8',
  '/career-support': '0.75',
};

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
  const today = getDateKeys().dayKey;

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
    .send(`User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`);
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

app.get('/api/seo', async (_req, res) => {
  const seo = await storage.getSeo();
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
  const saved = await storage.saveSeo(req.body || {});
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
  .then(() => {
    app.listen(PORT, () => {
      console.log(`INMY Express Backend Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize storage:', err);
    process.exit(1);
  });
