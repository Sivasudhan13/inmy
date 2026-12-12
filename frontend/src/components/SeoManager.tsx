import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { fetchSeoConfig, SeoConfig, trackPageVisit } from '../utils/api';

// ─── Route metadata ────────────────────────────────────────────────────────────
// Every indexable URL gets a unique title, description, and keywords.
// Keywords include natural-language, transactional, and Tanglish variants
// matched to actual search intent for each page.
// No superlative claims (Best, No.1, Top-rated, Leading) unless verifiable.
// ──────────────────────────────────────────────────────────────────────────────

const FALLBACK_SEO: SeoConfig = {
  siteName: 'INMY Solutions',
  siteUrl: 'https://inmy-frontend-wcbw.vercel.app',
  defaultKeywords:
    'INMY, INMY Solutions, mobile app development Tamil Nadu, software company Tiruppur, app developers near me, app development for small business, business mobile app developers',
  routes: {

    // ── Homepage ───────────────────────────────────────────────────────────
    '/': {
      title: 'INMY Solutions | Mobile App Development, AI & Software Company in Tamil Nadu',
      description:
        'INMY Solutions (UDYAM-TN-28-0239662) — a technology and software engineering company in Tiruppur, Tamil Nadu. We build mobile apps, web platforms, AI systems, and offer WFH internships & campus placement training.',
      keywords:
        'INMY, INMY Solutions, mobile app development company Tamil Nadu, app development for small business, need an app for my business, custom app for my company, business mobile app developers, app developers near me, software company Tiruppur, Android iOS app development, startup application development, app development quotation, technology partner for startups, en business ku mobile app venum, app create panna company',
    },

    // ── Core pages ─────────────────────────────────────────────────────────
    '/about': {
      title: 'About INMY Solutions | Founded by Sivasudhan E — Tiruppur, Tamil Nadu',
      description:
        'INMY Solutions was founded by Sivasudhan E in Tiruppur, Tamil Nadu. MSME Registered: UDYAM-TN-28-0239662. We build mobile apps, web platforms, AI systems, and train software engineers.',
      keywords:
        'About INMY Solutions, Sivasudhan E, INMY founder, software company Tiruppur Tamil Nadu, MSME registered technology company, technology partner for startups Tamil Nadu',
    },
    '/services': {
      title: 'INMY Services | Mobile App, Web, AI & Custom Software Development — Tamil Nadu',
      description:
        'Android & iOS mobile app development, web application development, AI & ML systems, UI/UX design, and custom software solutions by INMY Solutions — Tiruppur, Tamil Nadu, India.',
      keywords:
        'INMY services, mobile app development, Android iOS app development, web development, AI development, software development Tamil Nadu, custom software Tiruppur, mobile application development agency, how to build an app for my business, company ku software venum, website develop panna company, app development quotation Tamil Nadu',
    },
    '/innovation': {
      title: 'INMY Innovation & R&D | AI, Computer Vision & Neuroscience — Tamil Nadu',
      description:
        'INMY Innovation Lab explores Applied AI, Computer Vision, Machine Learning, and Neuroscience (Brain-Computer Interface) research in Tamil Nadu, India.',
      keywords:
        'INMY innovation, AI R&D Tamil Nadu, artificial intelligence development, computer vision, neuroscience BCI research India, AI innovation company Tiruppur, AI solutions for business Tamil Nadu',
    },
    '/industries': {
      title: 'INMY Industries | Food Tech, AI, FinTech & Enterprise Digital Platforms',
      description:
        'INMY builds digital platforms and mobile ecosystems for Food Tech, FinTech, Healthcare, Hyperlocal Services, and Enterprise clients across Tamil Nadu and India.',
      keywords:
        'INMY industries, food tech app development, fintech app development, healthcare software Tamil Nadu, enterprise mobile app development India, custom app for my company Tamil Nadu',
    },
    '/our-work': {
      title: 'INMY Portfolio | Mobile Apps, AI & Web Projects — Tamil Nadu',
      description:
        'Explore INMY Solutions portfolio — mobile ecosystems, AI assistants, digital platforms, and custom software projects built for clients across Tamil Nadu and India.',
      keywords:
        'INMY portfolio, mobile app projects Tamil Nadu, software portfolio, AI projects India, web development portfolio Tiruppur, app development examples Tamil Nadu',
    },
    '/academy': {
      title: 'INMY Academy | Campus Placement Training, WFH Internships & IT Courses — Tamil Nadu',
      description:
        'INMY Academy offers campus placement training for colleges, Work-From-Home (WFH) engineering internships, and Full-Stack, Mobile & AI development courses in Tamil Nadu.',
      keywords:
        'INMY Academy, campus placement training Tamil Nadu, WFH internship Tamil Nadu, software development training, IT training institute near me, project based IT training, IT training with placement assistance, software development internship, IT course with placement, software job kidaikka training, practical coding classes',
    },
    '/careers': {
      title: 'INMY Careers & Internships | Join INMY Solutions — Tiruppur, Tamil Nadu',
      description:
        'Explore career opportunities and remote internships at INMY Solutions. Join our engineering and research teams based in Tiruppur, Tamil Nadu.',
      keywords:
        'INMY careers, software engineering jobs Tamil Nadu, tech internships Tiruppur, remote internship Tamil Nadu, app developer jobs, software jobs for freshers, fresher placement assistance, internship for software students',
    },
    '/contact': {
      title: 'Contact INMY Solutions | +91 81443 37544 — Tiruppur, Tamil Nadu, India',
      description:
        'Contact INMY Solutions for mobile app development, web development, AI R&D, or INMY Academy partnerships. Call +91 81443 37544 or email sivasudhanesakkidurai@gmail.com.',
      keywords:
        'contact INMY Solutions, INMY phone number, software company contact Tiruppur, app development inquiry Tamil Nadu, mobile application development agency contact Tamil Nadu',
    },

    // ── Service sub-pages ──────────────────────────────────────────────────
    '/services/mobile-app-development': {
      title: 'Mobile App Development Company in Tamil Nadu | Android & iOS — INMY Solutions',
      description:
        'INMY Solutions builds custom Android and iOS mobile applications for businesses in Tiruppur, Coimbatore, Erode, Chennai, and India. Need an app for your business? We handle everything from design to deployment.',
      keywords:
        'mobile app development company Tamil Nadu, need an app for my business, app development for small business, custom app for my company, business mobile app developers, app developers near me, Android app development Tiruppur, iOS app development Coimbatore, React Native developers Tamil Nadu, startup application development, app development quotation, how much does a business app cost, oru mobile app develop panna, business ku app create panna, mobile application development agency Tamil Nadu',
    },
    '/services/android-app-development': {
      title: 'Android App Development Company — Tiruppur, Coimbatore, Tamil Nadu | INMY',
      description:
        'Professional Android application development by INMY Solutions for businesses in Tiruppur, Coimbatore, Erode, and India. Fast, reliable, and user-friendly Android apps.',
      keywords:
        'Android app development company Tamil Nadu, Android developers Tiruppur, Android app development Coimbatore, Android application development India, hire Android developers Tamil Nadu, business Android app development, app create panna company Tamil Nadu',
    },
    '/services/ios-app-development': {
      title: 'iOS App Development Company — Tamil Nadu, India | INMY Solutions',
      description:
        'Custom iOS mobile app development by INMY Solutions for businesses in Tamil Nadu. Native Swift or React Native for iPhone and iPad.',
      keywords:
        'iOS app development company Tamil Nadu, iPhone app development Tiruppur, iOS developer Coimbatore, custom iOS app Tamil Nadu, iOS app development India, Swift app development Tamil Nadu',
    },
    '/services/web-development': {
      title: 'Web Development Company in Tamil Nadu | React, MERN & Full-Stack — INMY',
      description:
        'INMY Solutions builds modern, responsive websites and web applications for businesses in Tiruppur, Coimbatore, Erode, and Chennai. React, Node.js, and MERN stack development.',
      keywords:
        'web development company Tamil Nadu, website development Tiruppur, React web development Coimbatore, MERN stack development Tamil Nadu, website developers near me Tamil Nadu, website develop panna company, web application development agency Tamil Nadu, website development for small business Tamil Nadu',
    },
    '/services/software-development': {
      title: 'Custom Software Development Company — Tamil Nadu, India | INMY Solutions',
      description:
        'INMY Solutions delivers custom software for startups and businesses in Tamil Nadu. SaaS platforms, business management software, and enterprise solutions tailored to your needs.',
      keywords:
        'custom software development Tamil Nadu, software company Tiruppur, software development Coimbatore, business software development India, SaaS development Tamil Nadu, company ku software venum, custom app for my company Tamil Nadu, business application development',
    },
    '/services/ai-solutions': {
      title: 'AI Development Company in Tamil Nadu | Artificial Intelligence Solutions — INMY',
      description:
        'INMY Solutions builds AI-powered applications, intelligent chatbots, machine learning systems, and AI automation for businesses in Tamil Nadu and India.',
      keywords:
        'AI development company Tamil Nadu, artificial intelligence development Tiruppur, machine learning Tamil Nadu, AI solutions Coimbatore, AI chatbot development India, AI application development, AI solutions for business Tamil Nadu',
    },
    '/services/business-automation': {
      title: 'Business Automation Services — Tamil Nadu, India | INMY Solutions',
      description:
        'Automate your business workflows with INMY Solutions. Intelligent automation systems, process automation tools, and digital workflow solutions for Tamil Nadu businesses.',
      keywords:
        'business automation Tamil Nadu, workflow automation Tiruppur, process automation Coimbatore, intelligent automation India, digital automation solutions Tamil Nadu, business process automation Tamil Nadu',
    },
    '/services/ecommerce-development': {
      title: 'E-commerce App & Website Development — Tamil Nadu | INMY Solutions',
      description:
        'INMY Solutions builds e-commerce websites and mobile apps for businesses in Tamil Nadu. Custom online stores, marketplace platforms, and digital commerce solutions.',
      keywords:
        'ecommerce development Tamil Nadu, online store development Tiruppur, ecommerce app development Coimbatore, marketplace development India, ecommerce website Tamil Nadu, online shopping app development Tamil Nadu',
    },

    // ── Academy / Training pages ───────────────────────────────────────────
    '/academy/mern-stack': {
      title: 'MERN Stack Training in Tamil Nadu | INMY Academy',
      description:
        'Learn MERN Stack (MongoDB, Express, React, Node.js) with practical projects at INMY Academy. Industry-ready full-stack development training for students in Tamil Nadu.',
      keywords:
        'MERN stack training Tamil Nadu, MongoDB Express React Node training, full stack development course Tamil Nadu, INMY Academy MERN course, React JS training near me, MERN stack course Tamil, practical coding classes, web development training for beginners Tamil Nadu, MERN stack fresher jobs preparation, software development training Tamil Nadu',
    },
    '/academy/full-stack': {
      title: 'Full Stack Development Training — Tamil Nadu | INMY Academy',
      description:
        'Full stack web development training with real project experience at INMY Academy. Learn React, Node.js, databases, and deployment for a software engineering career in Tamil Nadu.',
      keywords:
        'full stack development training Tamil Nadu, full stack developer training, web development training for beginners, React JS training near me, project based IT training, practical coding classes, IT training institute near me, software development training Tamil Nadu, full stack developer course Tamil Nadu',
    },
    '/academy/internship': {
      title: 'Software Engineering WFH Internship — Tamil Nadu | INMY Academy',
      description:
        'Work-From-Home software engineering internship at INMY Academy. Practical project experience in mobile, web, and AI development with a verified certificate for students in Tamil Nadu.',
      keywords:
        'software internship Tamil Nadu, WFH internship Tamil Nadu, work from home internship, software engineering internship, INMY Academy internship certificate, software development internship, internship for software students, IT training with placement assistance',
    },

    // ── Career support ─────────────────────────────────────────────────────
    '/career-support': {
      title: 'Software Career Guidance for Freshers — Tamil Nadu | INMY',
      description:
        'Career guidance and job readiness support for software engineering freshers in Tamil Nadu. Resume preparation, technical interview preparation, portfolio building — honest guidance, no false promises.',
      keywords:
        'software career guidance Tamil Nadu, fresher placement assistance, software jobs for freshers, IT career guidance, software developer interview preparation, resume preparation for IT freshers, career support for engineering students, software development career guidance, fresher ku IT job guidance, MERN stack fresher jobs, interview preparation for freshers',
    },

    // ── Location pages ─────────────────────────────────────────────────────
    '/locations/tiruppur': {
      title: 'Mobile App & Software Development Company in Tiruppur | INMY Solutions',
      description:
        'INMY Solutions (UDYAM-TN-28-0239662) is a government-registered mobile app and software development company based in Tiruppur, Tamil Nadu. Serving textile businesses, startups, and local enterprises.',
      keywords:
        'mobile app development company Tiruppur, software company Tiruppur, app developers Tiruppur, website development Tiruppur, Android app development Tiruppur, app create panna company Tiruppur, business ku app create panna, software company near me Tiruppur, custom software Tiruppur',
    },
    '/locations/coimbatore': {
      title: 'Mobile App & Software Development Company in Coimbatore | INMY Solutions',
      description:
        'INMY Solutions serves businesses in Coimbatore with mobile app development, web development, custom software, and AI solutions. Contact us to discuss your project.',
      keywords:
        'mobile app development company Coimbatore, software company Coimbatore, app developers Coimbatore, website development Coimbatore, AI development Coimbatore, app create panna company Coimbatore, mobile application development agency Coimbatore, Android iOS app Coimbatore',
    },
    '/locations/erode': {
      title: 'Mobile App & Software Development Company in Erode | INMY Solutions',
      description:
        'INMY Solutions provides mobile app development, web development, and custom software services to businesses in Erode, Tamil Nadu.',
      keywords:
        'mobile app development company Erode, software company Erode, app developers Erode, website development Erode, custom software Erode, business app development Erode, Android iOS app Erode',
    },
    '/locations/chennai': {
      title: 'Mobile App & Software Development Services in Chennai | INMY Solutions',
      description:
        'INMY Solutions serves businesses in Chennai with mobile app development, AI solutions, web applications, and custom software engineering.',
      keywords:
        'mobile app development Chennai, software development company Chennai, app developers Chennai, web development Chennai, AI development Chennai, startup application development Chennai, mobile application development agency Chennai',
    },
  },
};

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

// ─── Breadcrumb label map ─────────────────────────────────────────────────────

const BREADCRUMB_LABELS: Record<string, string> = {
  '/': 'Home',
  '/services': 'Services',
  '/services/mobile-app-development': 'Mobile App Development',
  '/services/android-app-development': 'Android App Development',
  '/services/ios-app-development': 'iOS App Development',
  '/services/web-development': 'Web Development',
  '/services/software-development': 'Software Development',
  '/services/ai-solutions': 'AI Solutions',
  '/services/business-automation': 'Business Automation',
  '/services/ecommerce-development': 'E-commerce Development',
  '/academy': 'INMY Academy',
  '/academy/mern-stack': 'MERN Stack Training',
  '/academy/full-stack': 'Full Stack Training',
  '/academy/internship': 'Internship Program',
  '/career-support': 'Career Support',
  '/innovation': 'Innovation & R&D',
  '/industries': 'Industries',
  '/our-work': 'Our Work',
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
      '/services/web-development': {
        name: 'Web Development',
        description:
          'Modern responsive websites and web applications using React, Node.js, and MERN stack for businesses in Tamil Nadu.',
      },
      '/services/software-development': {
        name: 'Custom Software Development',
        description:
          'Custom software solutions, SaaS platforms, and business management systems for startups and enterprises in Tamil Nadu.',
      },
      '/services/ai-solutions': {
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
        'Contact INMY Solutions for mobile app development, web development, AI solutions, or INMY Academy partnerships. Phone: +91 81443 37544. Email: sivasudhanesakkidurai@gmail.com.',
      mainEntity: { '@id': `${base}/#organization` },
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

// ─── Component ────────────────────────────────────────────────────────────────

export const SeoManager: React.FC = () => {
  const location = useLocation();
  const seoRef = useRef<SeoConfig>(FALLBACK_SEO);
  const lastTrackedRef = useRef<string>('');

  useEffect(() => {
    let mounted = true;
    fetchSeoConfig().then((remote) => {
      if (mounted && remote) {
        seoRef.current = remote;
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const path = location.pathname.replace(/\/+$/, '') || '/';
    const cfg = seoRef.current;
    const meta =
      cfg.routes[path] ||
      FALLBACK_SEO.routes[path] ||
      FALLBACK_SEO.routes['/'];

    const siteBase = cfg.siteUrl.replace(/\/+$/, '');
    const fullUrl = path === '/' ? `${siteBase}/` : `${siteBase}${path}`;
    const ogImage = `${siteBase}/og-image.png`;

    // ── Document metadata ──────────────────────────────────────────────
    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertMeta('name', 'keywords', meta.keywords || cfg.defaultKeywords);
    upsertMeta(
      'name',
      'robots',
      'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );

    // ── Open Graph ─────────────────────────────────────────────────────
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', fullUrl);
    upsertMeta('property', 'og:site_name', 'INMY Solutions');
    upsertMeta('property', 'og:locale', 'en_IN');
    upsertMeta('property', 'og:image', ogImage);
    upsertMeta('property', 'og:image:width', '1200');
    upsertMeta('property', 'og:image:height', '630');
    upsertMeta('property', 'og:image:alt', meta.title);

    // ── Twitter Card ───────────────────────────────────────────────────
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertMeta('name', 'twitter:image', ogImage);

    // ── Canonical ──────────────────────────────────────────────────────
    upsertCanonical(fullUrl);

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
    ldScript.textContent = JSON.stringify(buildRouteJsonLd(path, cfg.siteUrl));

    // ── Page view tracking ─────────────────────────────────────────────
    if (lastTrackedRef.current !== path) {
      lastTrackedRef.current = path;
      trackPageVisit(path);
    }
  }, [location.pathname]);

  return null;
};
