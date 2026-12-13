import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { fetchSeoConfig, trackPageVisit } from '../utils/api';
import routeManifest from '../../seo/route-manifest.json';
import blogData from '../../seo/blog-posts.json';
import portfolioData from '../../seo/portfolio-categories.json';
// ─── Route metadata ────────────────────────────────────────────────────────────
// Single source of truth: frontend/seo/route-manifest.json.
// The same manifest drives the build-time prerender step (scripts/prerender.mjs),
// the generated sitemap.xml, and this client-side manager (which only needs to
// reconcile metadata after hydration and apply admin overrides fetched from the
// backend). No keywords meta is emitted — Google ignores it and stuffed keyword
// lists read as spam to other engines. Keyword research lives in IntentMesh.
// ──────────────────────────────────────────────────────────────────────────────
interface RouteMeta {
  title: string;
  description: string;
}
const MANIFEST_ROUTES = routeManifest.routes as Record<string, RouteMeta>;
// SITE_URL is locked to the manifest's site.url (https://inmy.dev).
// The manifest is the single authoritative source committed to the repository.
// We do NOT read VITE_SITE_URL at runtime — a stale env var cannot override
// the committed domain and cause canonical mismatches in GSC.
const SITE_URL: string = routeManifest.site.url.replace(/\/+$/, '');
const OG_IMAGE_PATH = '/founder-sivasuthan.jpg';
const NOINDEX_PATHS = new Set(['/city']);
const BLOG_POSTS = blogData.posts as {
  slug: string;
  title: string;
  description: string;
  category: string;
  publishedAt: string;
  updatedAt?: string;
}[];
const PORTFOLIO_CATEGORIES = portfolioData.categories as {
  id: string;
  category: string;
  description: string;
}[];
const blogPostAt = (slug: string) => BLOG_POSTS.find((p) => p.slug === slug);
const portfolioCategoryAt = (id: string) =>
  PORTFOLIO_CATEGORIES.find((c) => c.id === id);
// ─── Helpers ──────────────────────────────────────────────────────────────────
function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}
function upsertCanonical(href: string) {
  let el = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}
// ─── hreflang management ─────────────────────────────────────────────────────
// English-only today: self-referencing en + x-default on every page.
// When genuine Tamil (/ta/*) or other language versions exist, emit reciprocal
// annotations here AND in the prerendered HTML — hreflang injected only after
// hydration is not reliably consumed by crawlers.
function upsertHreflang(lang: string, href: string, id: string) {
  const existing = document.querySelector(`link[hreflang="${lang}"]`) as HTMLLinkElement | null;
  if (existing) { existing.href = href; return; }
  const el = document.createElement('link');
  el.rel = 'alternate';
  el.setAttribute('hreflang', lang);
  el.href = href;
  el.id = id;
  document.head.appendChild(el);
}
const BREADCRUMB_LABELS: Record<string, string> = {
  '/': 'Home',
  '/services': 'Services',
  '/services/mobile-app-development': 'Mobile App Development',
  '/services/android-app-development': 'Android App Development',
  '/services/ios-app-development': 'iOS App Development',
  '/services/react-native-development': 'React Native Development',
  '/services/web-development': 'Web Development',
  '/services/custom-software-development': 'Custom Software Development',
  '/services/saas-development': 'SaaS Development',
  '/services/api-integration': 'API Integration',
  '/services/ai-development': 'AI Solutions',
  '/services/business-automation': 'Business Automation',
  '/services/ecommerce-development': 'E-commerce Development',
  '/services/business-app-development': 'Business App Development',
  '/services/digital-transformation': 'Digital Transformation',
  '/services/startup-development': 'Startup Development',
  '/projects': 'Projects',
  '/case-studies': 'Case Studies',
  '/blog': 'Blog',
  '/locations/tamil-nadu': 'Tamil Nadu',
  '/locations/bangalore': 'Bangalore',
  '/locations/india': 'India',
  '/academy': 'INMY Academy',
  '/academy/mern-stack': 'MERN Stack Training',
  '/academy/full-stack': 'Full Stack Training',
  '/academy/internship': 'Internship Program',
  '/career-support': 'Career Support',
  '/innovation': 'Innovation & R&D',
  '/industries': 'Industries',
  '/about': 'About INMY',
  '/careers': 'Careers',
  '/contact': 'Contact',
  '/locations/tiruppur': 'Tiruppur',
  '/locations/coimbatore': 'Coimbatore',
  '/locations/erode': 'Erode',
  '/locations/chennai': 'Chennai',
};
// ─── Per-route JSON-LD builder ────────────────────────────────────────────────
function buildRouteJsonLd(path: string, siteUrl: string) {
  const base = siteUrl.replace(/\/+$/, '');
  const segments = path.split('/').filter(Boolean);
  // Build breadcrumb items from URL segments
  const breadcrumbItems: Record<string, unknown>[] = [
    { '@type': 'ListItem', position: 1, name: 'INMY Solutions', item: `${base}/` },
  ];
  if (path !== '/') {
    segments.forEach((seg, idx) => {
      const segPath = '/' + segments.slice(0, idx + 1).join('/');
      const name =
        BREADCRUMB_LABELS[segPath] ||
        seg.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: idx + 2,
        name,
        item: `${base}${segPath}`,
      });
    });
  }
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'BreadcrumbList',
      '@id': `${base}${path}#breadcrumb`,
      itemListElement: breadcrumbItems,
    },
  ];
  // ── Service pages ──────────────────────────────────────────────────────
  if (path === '/services' || path.startsWith('/services/')) {
    const serviceMap: Record<string, { name: string; description: string }> = {
      '/services': {
        name: 'Software & Technology Services',
        description:
          'Mobile app development, web development, AI solutions, software development, business automation, and e-commerce development by INMY Solutions in Tamil Nadu.',
      },
      '/services/mobile-app-development': {
        name: 'Mobile App Development',
        description:
          'Custom Android and iOS mobile application development for businesses across Tamil Nadu and India. React Native and native development.',
      },
      '/services/android-app-development': {
        name: 'Android App Development',
        description:
          'Professional Android application development for businesses in Tiruppur, Coimbatore, Erode, Chennai, and India.',
      },
      '/services/ios-app-development': {
        name: 'iOS App Development',
        description:
          'Custom iPhone and iPad application development using native Swift or React Native for businesses in Tamil Nadu.',
      },
      '/services/react-native-development': {
        name: 'React Native App Development',
        description:
          'Cross-platform mobile application development with React Native — one codebase for Android and iOS — for businesses across India.',
      },
      '/services/web-development': {
        name: 'Web Development',
        description:
          'Modern responsive websites and web applications using React, Node.js, and MERN stack for businesses in Tamil Nadu.',
      },
      '/services/custom-software-development': {
        name: 'Custom Software Development',
        description:
          'Custom software solutions, SaaS platforms, and business management systems for startups and enterprises in Tamil Nadu.',
      },
      '/services/saas-development': {
        name: 'SaaS Application Development',
        description:
          'Multi-tenant SaaS product development with subscription billing and scalable architecture for startups in India.',
      },
      '/services/api-integration': {
        name: 'API Integration & Development',
        description:
          'REST and GraphQL API development plus third-party integrations — payment gateways, CRMs and delivery platforms — for businesses in India.',
      },
      '/services/ai-development': {
        name: 'AI & Machine Learning Solutions',
        description:
          'AI-powered applications, intelligent chatbots, machine learning integration, and AI automation for businesses across India.',
      },
      '/services/business-automation': {
        name: 'Business Automation',
        description:
          'Intelligent workflow automation, process automation tools, and digital automation solutions for businesses in Tamil Nadu.',
      },
      '/services/ecommerce-development': {
        name: 'E-commerce Development',
        description:
          'Custom e-commerce websites, mobile shopping apps, and marketplace platforms for businesses in Tamil Nadu and India.',
      },
      '/services/business-app-development': {
        name: 'Business App Development',
        description:
          'Operational business applications — billing, field tracking, inventory, approvals and customer portals — for businesses across Tamil Nadu and India.',
      },
      '/services/digital-transformation': {
        name: 'Digital Transformation Services',
        description:
          'Incremental digitisation of business operations — process mapping, structured data systems, staff-facing tools and reporting — for businesses across Tamil Nadu and India.',
      },
      '/services/startup-development': {
        name: 'Startup Technology Development',
        description:
          'MVP scoping, mobile and web builds, backend APIs and iteration support for startup founders across India.',
      },
    };
    const svc = serviceMap[path] || serviceMap['/services'];
    graph.push({
      '@type': 'Service',
      '@id': `${base}${path}#service`,
      name: svc.name,
      description: svc.description,
      provider: { '@id': `${base}/#organization` },
      areaServed: [
        { '@type': 'City', name: 'Tiruppur' },
        { '@type': 'City', name: 'Coimbatore' },
        { '@type': 'City', name: 'Erode' },
        { '@type': 'City', name: 'Chennai' },
        { '@type': 'State', name: 'Tamil Nadu' },
        { '@type': 'Country', name: 'India' },
      ],
      url: `${base}${path}`,
    });
  }
  // ── Academy page ───────────────────────────────────────────────────────
  if (path === '/academy') {
    graph.push({
      '@type': 'EducationalOrganization',
      '@id': `${base}/academy#academy`,
      name: 'INMY Academy',
      url: `${base}/academy`,
      description:
        'INMY Academy provides campus placement training, WFH engineering internships, and full-stack, mobile, and AI development courses for students across Tamil Nadu.',
      parentOrganization: { '@id': `${base}/#organization` },
      areaServed: { '@type': 'State', name: 'Tamil Nadu, India' },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'INMY Academy Programs',
        itemListElement: [
          {
            '@type': 'Course',
            name: 'Campus Placement Training for Colleges',
            description:
              'On-campus DSA, aptitude, project building & mock interviews for engineering colleges in Tamil Nadu.',
          },
          {
            '@type': 'Course',
            name: 'Work-From-Home Engineering & AI Internship',
            description:
              'Remote mentored internships for colleges and direct students — mobile, web, and AI tracks.',
          },
          {
            '@type': 'Course',
            name: 'Full-Stack Web, Mobile App & Applied AI Courses',
            description:
              'Industry-ready hands-on engineering courses covering React, Node.js, React Native, and Applied AI.',
          },
        ],
      },
    });
  }
  // ── Academy sub-pages ──────────────────────────────────────────────────
  if (path.startsWith('/academy/')) {
    const trackSlug = path.split('/').pop() || '';
    const trackNames: Record<string, string> = {
      'mern-stack': 'MERN Stack Development Training',
      'full-stack': 'Full Stack Web Development Training',
      internship: 'Work-From-Home Software Engineering Internship',
    };
    const trackName = trackNames[trackSlug] || 'INMY Academy Program';
    graph.push({
      '@type': 'Course',
      '@id': `${base}${path}#course`,
      name: trackName,
      description: `${trackName} at INMY Academy in Tamil Nadu. Practical, project-based learning for engineering students and freshers.`,
      provider: { '@id': `${base}/#organization` },
      url: `${base}${path}`,
      educationalLevel: 'Beginner to Intermediate',
      inLanguage: 'en',
      hasCourseInstance: {
        '@type': 'CourseInstance',
        courseMode: 'Online',
        location: 'Work-From-Home (Remote), Tamil Nadu, India',
      },
    });
  }
  // ── Career support page ────────────────────────────────────────────────
  if (path === '/career-support') {
    graph.push({
      '@type': 'Service',
      '@id': `${base}/career-support#service`,
      name: 'Software Career Guidance for Freshers',
      description:
        'Career guidance, resume preparation, technical interview preparation, and portfolio building support for software engineering freshers in Tamil Nadu.',
      provider: { '@id': `${base}/#organization` },
      areaServed: { '@type': 'State', name: 'Tamil Nadu, India' },
      url: `${base}/career-support`,
    });
  }
  // ── Innovation page ────────────────────────────────────────────────────
  if (path === '/innovation') {
    graph.push({
      '@type': 'ResearchOrganization',
      '@id': `${base}/innovation#lab`,
      name: 'INMY Innovation Lab',
      url: `${base}/innovation`,
      description:
        'INMY Innovation Lab conducts applied research in Artificial Intelligence, Computer Vision, Machine Learning, and exploratory Neuroscience & Brain-Computer Interface concepts.',
      parentOrganization: { '@id': `${base}/#organization` },
    });
  }
  // ── Location pages ─────────────────────────────────────────────────────
  if (path.startsWith('/locations/')) {
    const citySlug = path.split('/').pop() || '';
    const cityName = citySlug.charAt(0).toUpperCase() + citySlug.slice(1);
    graph.push({
      '@type': 'Service',
      '@id': `${base}${path}#service`,
      name: `Mobile App & Software Development in ${cityName}`,
      description: `INMY Solutions provides mobile app development, web development, custom software, and AI solutions to businesses and startups in ${cityName}, Tamil Nadu.`,
      provider: { '@id': `${base}/#organization` },
      areaServed: { '@type': 'City', name: cityName },
      url: `${base}${path}`,
    });
  }
  // ── Contact page ───────────────────────────────────────────────────────
  if (path === '/contact') {
    graph.push({
      '@type': 'ContactPage',
      '@id': `${base}/contact#page`,
      url: `${base}/contact`,
      name: 'Contact INMY Solutions',
      description:
        'Contact INMY Solutions for mobile app development, web development, AI solutions, or INMY Academy partnerships. Phone: +91 81443 37544. Email: sivasudhanofficial@gmail.com.',
      mainEntity: { '@id': `${base}/#organization` },
    });
  }
  // ── Blog article pages ─────────────────────────────────────────────────
  if (path.startsWith('/blog/')) {
    const post = blogPostAt(path.split('/').pop() || '');
    if (post) {
      graph.push({
        '@type': 'Article',
        '@id': `${base}${path}#article`,
        headline: post.title,
        description: post.description,
        datePublished: post.publishedAt,
        dateModified: post.updatedAt || post.publishedAt,
        author: { '@type': 'Person', name: blogData.author?.name || 'Sivasudhan E' },
        publisher: { '@id': `${base}/#organization` },
        mainEntityOfPage: `${base}${path}`,
        articleSection: post.category,
        inLanguage: 'en',
      });
    }
  }
  // ── Project detail pages ───────────────────────────────────────────────
  if (path.startsWith('/projects/')) {
    const category = portfolioCategoryAt(path.split('/').pop() || '');
    if (category) {
      graph.push({
        '@type': 'CreativeWork',
        '@id': `${base}${path}#work`,
        name: category.category,
        description: category.description,
        creator: { '@id': `${base}/#organization` },
        url: `${base}${path}`,
      });
    }
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
// ─── Component ────────────────────────────────────────────────────────────────
export const SeoManager: React.FC = () => {
  const location = useLocation();
  const remoteRoutesRef = useRef<Record<string, RouteMeta> | null>(null);
  const remoteSiteUrlRef = useRef<string | null>(null);
  const lastTrackedRef = useRef<string>('');
  useEffect(() => {
    let mounted = true;
    fetchSeoConfig().then((remote) => {
      if (mounted && remote) {
        remoteRoutesRef.current = remote.routes as Record<string, RouteMeta>;
        // Never accept a remote siteUrl that differs from the build-time
        // canonical domain. The admin panel may hold a stale or wrong value
        // (e.g. a planned future domain that is not yet live). The prerendered
        // HTML, the sitemap and robots.txt all use SITE_URL from the manifest,
        // so the runtime metadata must stay consistent with that.
        const remoteHost = remote.siteUrl?.replace(/\/+$/, '');
        const buildHost  = SITE_URL.replace(/\/+$/, '');
        if (remoteHost && remoteHost === buildHost) {
          remoteSiteUrlRef.current = remoteHost;
        }
        // If the remote domain differs, we silently ignore it and keep SITE_URL.
        // Titles and descriptions from the remote are still accepted because
        // they do not affect canonical URLs.
      }
    });
    return () => {
      mounted = false;
    };
  }, []);
  useEffect(() => {
    const path = location.pathname.replace(/\/+$/, '') || '/';
    const remoteRoutes = remoteRoutesRef.current;
    const siteBase = (remoteSiteUrlRef.current || SITE_URL).replace(/\/+$/, '');
    // Dynamic content routes resolve metadata from the content source itself,
    // so blog articles and project pages never fall back to homepage metadata.
    const dynamicMeta = (() => {
      if (path.startsWith('/blog/')) {
        const post = blogPostAt(path.split('/').pop() || '');
        if (post) {
          return { title: `${post.title} | INMY Blog`, description: post.description };
        }
      }
      if (path.startsWith('/projects/')) {
        const category = portfolioCategoryAt(path.split('/').pop() || '');
        if (category) {
          return {
            title: `${category.category} — Engineering Profile | INMY Solutions`,
            description: category.description,
          };
        }
      }
      if (path === '/blog' || path === '/projects' || path === '/case-studies') {
        return MANIFEST_ROUTES[path];
      }
      return undefined;
    })();
    const meta =
      dynamicMeta ||
      (remoteRoutes && remoteRoutes[path]) ||
      MANIFEST_ROUTES[path] ||
      MANIFEST_ROUTES['/'];
    const fullUrl = path === '/' ? `${siteBase}/` : `${siteBase}${path}`;
    const ogImage = `${siteBase}${OG_IMAGE_PATH}`;
    // ── Document metadata ──────────────────────────────────────────────
    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertMeta(
      'name',
      'robots',
      NOINDEX_PATHS.has(path)
        ? 'noindex, follow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );
    upsertMeta('name', 'geo.region', 'IN-TN');
    upsertMeta('name', 'geo.placename', 'Tiruppur, Tamil Nadu, India');
    // ── Open Graph ─────────────────────────────────────────────────────
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', fullUrl);
    upsertMeta('property', 'og:site_name', 'INMY Solutions');
    upsertMeta('property', 'og:locale', 'en_IN');
    upsertMeta('property', 'og:image', ogImage);
    upsertMeta('property', 'og:image:alt', meta.title);
    // ── Twitter Card ───────────────────────────────────────────────────
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertMeta('name', 'twitter:image', ogImage);
    // ── Canonical ──────────────────────────────────────────────────────
    upsertCanonical(fullUrl);
    // ── hreflang — English-only site today: self-referencing en + x-default.
    upsertHreflang('en', fullUrl, 'hreflang-en');
    upsertHreflang('x-default', fullUrl, 'hreflang-xdefault');
    // ── Dynamic per-route JSON-LD ──────────────────────────────────────
    let ldScript = document.getElementById(
      'inmy-dynamic-jsonld'
    ) as HTMLScriptElement | null;
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.id = 'inmy-dynamic-jsonld';
      ldScript.type = 'application/ld+json';
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify(buildRouteJsonLd(path, siteBase));
    // ── Page view tracking ─────────────────────────────────────────────
    if (lastTrackedRef.current !== path) {
      lastTrackedRef.current = path;
      trackPageVisit(path);
    }
  }, [location.pathname]);
  return null;
};
