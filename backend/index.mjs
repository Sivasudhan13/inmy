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
const SITE_URL = process.env.SITE_URL || 'https://inmysolutions.com';
const CORS_ORIGINS = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const activeTokens = new Set();

const DEFAULT_SEO = {
  siteName: 'INMY Solutions',
  siteUrl: SITE_URL,
  defaultKeywords:
    'INMY, INMY Solutions, INMY Tech, INMY Academy, INMY Services, Best Application Development in Tamil Nadu, Mobile App Development Tamil Nadu, Web Development Tamil Nadu, AI & Innovation R&D Tamil Nadu, Neuroscience BCI Research India, WFH Internships Tamil Nadu, Campus Placement Training Colleges Tamil Nadu, Sivasudhan E',
  routes: {
    '/': {
      title:
        'INMY Solutions (INMY) | Best Application Development, AI Innovation & R&D in Tamil Nadu',
      description:
        'INMY Solutions (INMY) is a leading Technology, Software Engineering, AI Innovation & R&D company in Tamil Nadu, India. We build mobile apps, web platforms, AI systems, and offer WFH internships & campus placement training.',
      keywords:
        'INMY, INMY Solutions, INMY Services, INMY Academy, Best Application Development Tamil Nadu, Mobile App Development India, AI Software Company Tamil Nadu, INMY R&D',
    },
    '/about': {
      title: 'About INMY Solutions | Founded by Sivasudhan E in Tamil Nadu',
      description:
        'Learn about INMY Solutions, founded by Sivasudhan E in Vavipalayam, Tamil Nadu. Combining software engineering, AI, neuroscience exploration, and Tamil heritage.',
      keywords: 'About INMY, Sivasudhan E, INMY Founder, Tamil Nadu Tech Company, INMY Solutions',
    },
    '/services': {
      title: 'INMY Services | Mobile App, Web, AI & Automation Engineering',
      description:
        'End-to-end Android & iOS mobile app development, responsive web platforms, AI & ML assistants, UI/UX design, and custom software automation by INMY Solutions.',
      keywords: 'INMY Services, Mobile App Development Tamil Nadu, Web Development INMY, AI ML Services India',
    },
    '/innovation': {
      title: 'INMY Innovation & R&D | AI, Computer Vision & Neuroscience',
      description:
        'Explore INMY R&D in Applied Artificial Intelligence, Computer Vision, and exploratory Neuroscience & Brain-Computer Interface (EEG) systems.',
      keywords: 'INMY Innovation, AI R&D Tamil Nadu, Neuroscience BCI Research India, Computer Vision INMY',
    },
    '/industries': {
      title: 'INMY Industries | Food Tech, AI, FinTech & Enterprise Platforms',
      description:
        'Industry-grade digital platforms and mobile ecosystems engineered by INMY Solutions for food delivery, AI, fintech, cloud SaaS, and enterprise sectors.',
      keywords: 'INMY Industries, Enterprise Software Tamil Nadu, Food Delivery App Development',
    },
    '/our-work': {
      title: 'INMY Our Work & Architecture | Solutions Portfolio',
      description:
        'Discover INMY Solutions project architectures across mobile ecosystems, AI assistants, food delivery platforms, and intelligent cloud systems.',
      keywords: 'INMY Our Work, INMY Portfolio, Mobile App Architecture, AI Systems INMY',
    },
    '/academy': {
      title: 'INMY Academy | Campus Placement Training, WFH Internships & Courses',
      description:
        'Partner with INMY Academy for on-campus college placement training, Work-From-Home (WFH) internships for colleges and students, and industry-ready Full-Stack, Mobile & AI courses.',
      keywords: 'INMY Academy, Campus Placement Training Tamil Nadu, Work From Home Internship India',
    },
    '/careers': {
      title: 'INMY Careers & Internships | Join INMY Engineering & Research',
      description:
        'Join INMY Solutions engineering and research team in Tamil Nadu or apply for remote internships in software, mobile, AI, and design.',
      keywords: 'INMY Careers, Software Jobs Tamil Nadu, Engineering Internships INMY',
    },
    '/contact': {
      title: 'Contact INMY Solutions | +91 81443 37544 — Tamil Nadu, India',
      description:
        'Get in touch with INMY Solutions for mobile apps, web platforms, AI R&D, or INMY Academy college partnerships. Call +91 81443 37544 or email sivasudhanofficial@gmail.com.',
      keywords: 'Contact INMY, INMY Phone Number, INMY Tamil Nadu, Sivasudhan E Contact',
    },
  },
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
  const routes = Object.keys(seo?.routes || DEFAULT_SEO.routes);
  const today = getDateKeys().dayKey;

  const urls = routes
    .map((route) => {
      const priority =
        route === '/'
          ? '1.0'
          : route === '/academy' || route === '/services'
          ? '0.9'
          : '0.85';
      return `  <url>
    <loc>${base}${route === '/' ? '/' : route}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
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
    .send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`);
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
