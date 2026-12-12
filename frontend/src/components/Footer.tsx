import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { COMPANY_INFO } from '../data/company';
import { scrollToSection } from '../utils/scroll';
import { InmyLogo } from './InmyLogo';

export const Footer: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLink = (id: string) => {
    if (id === 'about') {
      navigate('/about');
      return;
    }
    if (id === 'services') {
      navigate('/services');
      return;
    }
    if (id === 'industries') {
      navigate('/industries');
      return;
    }
    if (id === 'innovation') {
      navigate('/innovation');
      return;
    }
    if (id === 'our-work') {
      navigate('/projects');
      return;
    }
    if (id === 'careers') {
      navigate('/careers');
      return;
    }
    if (id === 'contact') {
      navigate('/contact');
      return;
    }
    if (location.pathname !== '/') {
      navigate(`/#${id}`);
      return;
    }
    scrollToSection(id);
  };
  const companyLinks = [
    { label: 'Home', id: 'home' },
    { label: 'About Us', id: 'about' },
    { label: 'Our Work', id: 'our-work' },
    { label: 'Careers', id: 'careers' },
  ];

  const serviceLinks = [
    { label: 'Mobile App Development', href: '/services/mobile-app-development' },
    { label: 'Web Development', href: '/services/web-development' },
    { label: 'AI Development', href: '/services/ai-development' },
    { label: 'Custom Software Development', href: '/services/custom-software-development' },
    { label: 'Business Automation', href: '/services/business-automation' },
    { label: 'Digital Transformation', href: '/services/digital-transformation' },
    { label: 'Startup Development', href: '/services/startup-development' },
    { label: 'Projects', href: '/projects' },
    { label: 'Case Studies', href: '/case-studies' },
    { label: 'Blog', href: '/blog' },
    { label: 'Industries', href: '/industries' },
    { label: 'Careers', href: '/careers' },
  ];

  const innovationLinks = [
    { label: 'Artificial Intelligence', id: 'innovation' },
    { label: 'Neuroscience', id: 'innovation' },
    { label: 'Automation', id: 'innovation' },
    { label: 'Emerging Technologies', id: 'innovation' },
  ];

  return (
    <footer className="bg-[#0B0B0D] text-white pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Top Row: Logo + Tagline */}
        <div className="pb-10 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <InmyLogo variant="dark" size="md" />
            <p className="mt-2.5 text-sm text-[#9A9BA1]">
              {COMPANY_INFO.tagline}
            </p>
          </div>
          <p className="text-xs text-[#9A9BA1] max-w-sm">
            Technology, software engineering, artificial intelligence, and emerging technology exploration.
          </p>
        </div>

        {/* Organized 4-Column Corporate Footer */}
        <div className="py-12 grid grid-cols-2 md:grid-cols-4 gap-8 border-b border-white/10">
          {/* COMPANY */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white mb-4">
              Company
            </h3>
            <ul className="space-y-2.5">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLink(link.id);
                    }}
                    className="text-sm text-[#9A9BA1] hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* SERVICES */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white mb-4">
              Services
            </h3>
            <ul className="space-y-2.5">
              {serviceLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-sm text-[#9A9BA1] hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* INNOVATION */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white mb-4">
              Innovation
            </h3>
            <ul className="space-y-2.5">
              {innovationLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLink(link.id);
                    }}
                    className="text-sm text-[#9A9BA1] hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* CONTACT */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white mb-4">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-[#9A9BA1]">
              <li>
                <a
                  href={COMPANY_INFO.contact.phoneHref}
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#9C2FF1] shrink-0" />
                  <span>{COMPANY_INFO.contact.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={COMPANY_INFO.contact.emailHref}
                  className="inline-flex items-center gap-2 hover:text-white transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-[#9C2FF1] shrink-0" />
                  <span>{COMPANY_INFO.contact.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={COMPANY_INFO.contact.mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-2 hover:text-white transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#9C2FF1] shrink-0 mt-0.5" />
                  <span>{COMPANY_INFO.contact.locationFull}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9A9BA1]">
          <p>{COMPANY_INFO.copyright}</p>

          {/* Social links */}
          <div className="flex items-center gap-4">
            <a
              href={COMPANY_INFO.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="INMY Solutions on Instagram"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              {/* Instagram icon */}
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
              </svg>
              <span>Instagram</span>
            </a>

            <a
              href={COMPANY_INFO.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="INMY Solutions on LinkedIn"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              {/* LinkedIn icon */}
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
              <span>LinkedIn</span>
            </a>
          </div>

          <p>Founded by {COMPANY_INFO.founder.name}</p>
        </div>
      </div>
    </footer>
  );
};
