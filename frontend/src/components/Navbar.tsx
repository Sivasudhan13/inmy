import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { NAV_ITEMS } from '../data/company';
import { useActiveSection } from '../hooks/useActiveSection';
import { scrollToSection } from '../utils/scroll';
import { InmyLogo } from './InmyLogo';

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const activeSection = useActiveSection();
  const location = useLocation();
  const navigate = useNavigate();

  const isAboutPage = location.pathname === '/about';
  const isServicesPage = location.pathname === '/services';
  const isIndustriesPage = location.pathname === '/industries';
  const isInnovationPage = location.pathname === '/innovation';
  const isOurWorkPage = location.pathname === '/our-work';
  const isAcademyPage = location.pathname === '/academy';
  const isCareersPage = location.pathname === '/careers';
  const isContactPage = location.pathname === '/contact';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setServicesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    setServicesOpen(false);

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

    if (id === 'academy') {
      navigate('/academy');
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

  return (
    <header className="sticky top-0 z-40 w-full px-4 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
      <div
        className={`pointer-events-auto mx-auto rounded-2xl border border-[#E9E9EC] bg-white/95 backdrop-blur-md shadow-[0_8px_30px_rgba(11,11,13,0.07)] h-16 flex items-center justify-between gap-4 transition-[max-width,padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled ? 'max-w-5xl px-4 sm:px-5' : 'max-w-6xl px-4 sm:px-6'
        }`}
      >
        {/* Left: INMY Logo + INMY CITY Entry */}
        <div className="flex flex-col items-start justify-center shrink-0">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9C2FF1] rounded-lg"
            aria-label="INMY Home"
          >
            <InmyLogo variant="light" size="md" />
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              navigate('/city');
            }}
            className={`-mt-0.5 ml-0.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.16em] transition-colors ${
              location.pathname === '/city'
                ? 'bg-[#9C2FF1] text-white'
                : 'bg-[#F5EEFF] text-[#9C2FF1] hover:bg-[#9C2FF1] hover:text-white'
            }`}
          >
            <span>INMY CITY</span>
          </button>
        </div>

        {/* Center: Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isSubRoute =
              isAboutPage ||
              isServicesPage ||
              isIndustriesPage ||
              isInnovationPage ||
              isOurWorkPage ||
              isAcademyPage ||
              isCareersPage ||
              isContactPage;
            const isActive =
              item.id === 'about'
                ? isAboutPage || (!isSubRoute && activeSection === 'about')
                : item.id === 'services'
                  ? isServicesPage || (!isSubRoute && activeSection === 'services')
                  : item.id === 'industries'
                    ? isIndustriesPage
                    : item.id === 'innovation'
                      ? isInnovationPage || (!isSubRoute && activeSection === 'innovation')
                      : item.id === 'our-work'
                        ? isOurWorkPage || (!isSubRoute && activeSection === 'our-work')
                        : item.id === 'academy'
                          ? isAcademyPage
                          : item.id === 'careers'
                          ? isCareersPage || (!isSubRoute && activeSection === 'careers')
                          : item.id === 'contact'
                            ? isContactPage || (!isSubRoute && activeSection === 'contact')
                            : !isSubRoute && activeSection === item.id;

            if (item.dropdown) {
              return (
                <div
                  key={item.id}
                  ref={dropdownRef}
                  className="relative"
                  onMouseEnter={() => setServicesOpen(true)}
                  onMouseLeave={() => setServicesOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => handleNavClick('services')}
                    aria-expanded={servicesOpen}
                    className={`inline-flex items-center gap-1 px-3.5 py-1.5 text-sm font-medium rounded-xl transition-colors ${
                      isActive || servicesOpen
                        ? 'text-[#9C2FF1] bg-[#F5EEFF]'
                        : 'text-[#0B0B0D]/80 hover:text-[#9C2FF1] hover:bg-[#F5EEFF]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        servicesOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {servicesOpen && (
                    <div className="absolute left-0 top-full pt-2.5 w-[330px] z-50">
                      <div className="rounded-2xl border border-[#E9E9EC] bg-white p-2 shadow-[0_14px_38px_rgba(11,11,13,0.1)]">
                        {item.dropdown.map((sub) => (
                          <a
                            key={sub.label}
                            href={sub.href}
                            onClick={(e) => {
                              e.preventDefault();
                              handleNavClick(sub.id);
                            }}
                            className="block rounded-xl px-3.5 py-2.5 hover:bg-[#F5EEFF] transition-colors"
                          >
                            <span className="block text-sm font-medium text-[#0B0B0D]">
                              {sub.label}
                            </span>
                            <span className="block text-xs text-[#6B6870] mt-0.5">
                              {sub.description}
                            </span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <a
                key={item.id}
                href={item.id === 'about' ? '/about' : item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`px-3.5 py-1.5 text-sm font-medium rounded-xl transition-colors ${
                  isActive
                    ? 'text-[#9C2FF1] bg-[#F5EEFF]'
                    : 'text-[#0B0B0D]/80 hover:text-[#9C2FF1] hover:bg-[#F5EEFF]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Right: Vivid Purple CTA + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('contact')}
            className="hidden lg:inline-flex items-center justify-center rounded-xl bg-[#9C2FF1] hover:bg-[#8722d9] text-white text-sm font-semibold px-5 py-2.5 shadow-[0_6px_18px_rgba(156,47,241,0.28)] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9C2FF1] focus-visible:ring-offset-2"
          >
            Let&apos;s connect
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#E9E9EC] bg-white text-[#0B0B0D] hover:bg-[#F7F7F9] transition-colors"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="pointer-events-auto lg:hidden mt-2 max-w-6xl mx-auto rounded-2xl border border-[#E9E9EC] bg-white shadow-xl px-5 py-5 max-h-[calc(100vh-5.5rem)] overflow-y-auto">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              if (item.dropdown) {
                return (
                  <div key={item.id} className="border-b border-[#E9E9EC]/60 py-1">
                    <button
                      type="button"
                      onClick={() => setMobileServicesOpen((prev) => !prev)}
                      className="w-full flex items-center justify-between px-3 py-3 text-base font-medium text-[#0B0B0D] rounded-xl hover:bg-[#F7F7F9]"
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          mobileServicesOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {mobileServicesOpen && (
                      <div className="pl-4 pb-2 space-y-1">
                        {item.dropdown.map((sub) => (
                          <a
                            key={sub.label}
                            href={sub.href}
                            onClick={(e) => {
                              e.preventDefault();
                              handleNavClick(sub.id);
                            }}
                            className="block px-3 py-2 text-sm text-[#6B6870] hover:text-[#0B0B0D] rounded-lg hover:bg-[#F7F7F9]"
                          >
                            {sub.label}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <a
                  key={item.id}
                  href={item.id === 'about' ? '/about' : item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className="px-3 py-3 text-base font-medium text-[#0B0B0D] rounded-xl hover:bg-[#F7F7F9] border-b border-[#E9E9EC]/60"
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="pt-5">
            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className="w-full rounded-xl bg-[#9C2FF1] hover:bg-[#8722d9] text-white text-sm font-semibold py-3 shadow-sm transition-colors"
            >
              Let&apos;s connect
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
