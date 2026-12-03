import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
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
      navigate('/our-work');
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
    { label: 'Mobile Development', id: 'services' },
    { label: 'Web Development', id: 'services' },
    { label: 'AI & Innovation', id: 'services' },
    { label: 'Software Engineering', id: 'services' },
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
          <p>Founded by {COMPANY_INFO.founder.name}</p>
        </div>
      </div>
    </footer>
  );
};
