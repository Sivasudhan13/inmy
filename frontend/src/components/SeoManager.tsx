import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { fetchSeoConfig, SeoConfig, trackPageVisit } from '../utils/api';

const FALLBACK_SEO: SeoConfig = {
  siteName: 'INMY Solutions',
  siteUrl: 'https://inmysolutions.com',
  defaultKeywords:
    'INMY, INMY Solutions, INMY Services, INMY Academy, Best Application Development in Tamil Nadu, AI Innovation R&D Tamil Nadu, WFH Internships, Campus Placement Training',
  routes: {
    '/': {
      title:
        'INMY Solutions (INMY) | Best Application Development, AI Innovation & R&D in Tamil Nadu',
      description:
        'INMY Solutions (INMY) is a leading Technology, Software Engineering, AI Innovation & R&D company in Tamil Nadu, India. Mobile apps, web platforms, AI systems, WFH internships & campus placement training.',
      keywords:
        'INMY, INMY Solutions, INMY Services, INMY Academy, Best Application Development Tamil Nadu, AI R&D Tamil Nadu',
    },
    '/about': {
      title: 'About INMY Solutions | Founded by Sivasudhan E in Tamil Nadu',
      description:
        'About INMY Solutions, founded by Sivasudhan E in Vavipalayam, Tamil Nadu — software engineering, AI, and neuroscience exploration.',
      keywords: 'About INMY, Sivasudhan E, INMY Solutions Tamil Nadu',
    },
    '/services': {
      title: 'INMY Services | Mobile App, Web, AI & Automation Engineering',
      description:
        'Android & iOS mobile app development, web platforms, AI & ML assistants, UI/UX design, and custom software automation by INMY Solutions.',
      keywords: 'INMY Services, Mobile App Development Tamil Nadu, Web Development INMY, AI Services',
    },
    '/innovation': {
      title: 'INMY Innovation & R&D | AI, Computer Vision & Neuroscience',
      description:
        'INMY R&D in Applied AI, Computer Vision, and exploratory Neuroscience & Brain-Computer Interface (EEG).',
      keywords: 'INMY Innovation, AI R&D Tamil Nadu, Neuroscience BCI Research',
    },
    '/industries': {
      title: 'INMY Industries | Food Tech, AI, FinTech & Enterprise Platforms',
      description:
        'Industry digital platforms and mobile ecosystems engineered by INMY Solutions.',
      keywords: 'INMY Industries, Enterprise Software Tamil Nadu',
    },
    '/our-work': {
      title: 'INMY Our Work & Architecture | Solutions Portfolio',
      description:
        'Explore INMY Solutions architectures across mobile ecosystems, AI assistants, and digital platforms.',
      keywords: 'INMY Our Work, INMY Portfolio, Mobile Architecture',
    },
    '/academy': {
      title:
        'INMY Academy | Campus Placement Training, WFH Internships & Courses',
      description:
        'Campus placement training for colleges, Work-From-Home (WFH) internships for colleges and students, and Full-Stack, Mobile & AI courses by INMY Academy.',
      keywords:
        'INMY Academy, Campus Placement Training Tamil Nadu, WFH Internship, Software Courses',
    },
    '/careers': {
      title: 'INMY Careers & Internships | Join INMY Solutions',
      description:
        'Join INMY engineering and research teams or apply for remote internships.',
      keywords: 'INMY Careers, Engineering Internships Tamil Nadu',
    },
    '/contact': {
      title: 'Contact INMY Solutions | +91 81443 37544 — Tamil Nadu, India',
      description:
        'Contact INMY Solutions for mobile apps, web platforms, AI R&D, or INMY Academy college partnerships.',
      keywords: 'Contact INMY, Sivasudhan E, INMY Tamil Nadu',
    },
  },
};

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

function buildRouteJsonLd(path: string, siteUrl: string) {
  const base = siteUrl.replace(/\/+$/, '');
  const labelMap: Record<string, string> = {
    '/': 'Home',
    '/services': 'INMY Services',
    '/academy': 'INMY Academy',
    '/innovation': 'Innovation & R&D',
    '/industries': 'Industries',
    '/our-work': 'Our Work',
    '/about': 'About INMY',
    '/careers': 'Careers',
    '/contact': 'Contact INMY',
  };

  const breadcrumbs = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'INMY Solutions', item: `${base}/` },
      ...(path !== '/'
        ? [
            {
              '@type': 'ListItem',
              position: 2,
              name: labelMap[path] || path.replace('/', ''),
              item: `${base}${path}`,
            },
          ]
        : []),
    ],
  };

  const graph: Record<string, unknown>[] = [breadcrumbs];

  if (path === '/' || path === '/services') {
    graph.push({
      '@type': 'Service',
      serviceType: 'Application Development, Web Platforms, AI & Automation',
      provider: { '@id': `${base}/#organization` },
      areaServed: { '@type': 'State', name: 'Tamil Nadu, India' },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'INMY Solutions Services',
        itemListElement: [
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Mobile App Development (Android & iOS)' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Web Application Development' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'AI & Machine Learning Systems' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'UI/UX Product Design' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Software & Workflow Automation' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Research & Prototyping (Neuroscience / BCI)' } },
        ],
      },
    });
  }

  if (path === '/academy') {
    graph.push({
      '@type': 'EducationalOrganization',
      name: 'INMY Academy',
      url: `${base}/academy`,
      parentOrganization: { '@id': `${base}/#organization` },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'INMY Academy Programs',
        itemListElement: [
          { '@type': 'Course', name: 'Campus Placement Training for Colleges', description: 'On-campus DSA, aptitude, project building & mock interviews.' },
          { '@type': 'Course', name: 'Work-From-Home Engineering & AI Internship', description: 'Remote mentored sprints for colleges & direct students.' },
          { '@type': 'Course', name: 'Full-Stack Web, Mobile App & Applied AI Courses', description: 'Industry-ready hands-on engineering courses.' },
        ],
      },
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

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
    const path = location.pathname || '/';
    const cfg = seoRef.current;
    const meta = cfg.routes[path] || FALLBACK_SEO.routes[path] || FALLBACK_SEO.routes['/'];
    const fullUrl = `${cfg.siteUrl.replace(/\/+$/, '')}${path === '/' ? '' : path}`;

    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertMeta('name', 'keywords', meta.keywords || cfg.defaultKeywords);
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', fullUrl);
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertCanonical(fullUrl);

    // Dynamic per-route JSON-LD (BreadcrumbList, Service OfferCatalog, Academy Courses)
    let ldScript = document.getElementById('inmy-dynamic-jsonld') as HTMLScriptElement | null;
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.id = 'inmy-dynamic-jsonld';
      ldScript.type = 'application/ld+json';
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify(buildRouteJsonLd(path, cfg.siteUrl));

    if (lastTrackedRef.current !== path) {
      lastTrackedRef.current = path;
      trackPageVisit(path);
    }
  }, [location.pathname]);

  return null;
};
