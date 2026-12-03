import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/company';
import { ContactForm } from '../components/ContactForm';

export const Contact: React.FC = () => {
  const actions = [
    {
      label: 'Call Now',
      value: COMPANY_INFO.contact.phoneDisplay,
      href: COMPANY_INFO.contact.phoneHref,
      icon: Phone,
      external: false,
    },
    {
      label: 'WhatsApp',
      value: 'Chat on WhatsApp',
      href: COMPANY_INFO.contact.whatsappHref,
      icon: MessageSquare,
      external: true,
    },
    {
      label: 'Email',
      value: COMPANY_INFO.contact.email,
      href: COMPANY_INFO.contact.emailHref,
      icon: Mail,
      external: false,
    },
    {
      label: 'Google Maps',
      value: COMPANY_INFO.contact.locationFull,
      href: COMPANY_INFO.contact.mapsHref,
      icon: MapPin,
      external: true,
    },
  ];

  return (
    <section
      id="contact"
      className="py-20 sm:py-24 bg-white"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Top Two-Tone Editorial CTA Header (matching reference) */}
        <div className="pb-12 border-b border-[#E9E9EC]">
          <h2 className="font-display text-4xl sm:text-5xl lg:text-[4rem] font-extrabold tracking-tight leading-[1.06]">
            <span className="block text-[#0B0B0D]">Have an idea?</span>
            <span className="block text-[#9A9BA1] font-semibold">Let&apos;s talk.</span>
          </h2>

          <div className="mt-8 pt-8 border-t border-[#E9E9EC] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <p className="text-sm sm:text-base text-[#6B6870] max-w-md leading-relaxed">
              Tell us about your idea, business requirements or technology challenges. Let&apos;s explore how we can build something meaningful together.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={COMPANY_INFO.contact.phoneHref}
                className="inline-flex items-center gap-2 rounded-full bg-[#9C2FF1] hover:bg-[#8722d9] text-white text-sm font-semibold px-6 py-3 shadow-[0_8px_22px_rgba(156,47,241,0.28)] transition-all"
              >
                <span>Call {COMPANY_INFO.contact.phoneDisplay}</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href={COMPANY_INFO.contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white border border-[#E9E9EC] hover:border-[#D6D6DA] text-[#0B0B0D] text-sm font-medium px-6 py-3 shadow-sm transition-all"
              >
                <span>WhatsApp us</span>
              </a>

              <a
                href={COMPANY_INFO.contact.emailHref}
                className="inline-flex items-center gap-2 rounded-full bg-white border border-[#0B0B0D]/20 hover:border-[#0B0B0D] text-[#0B0B0D] text-sm font-medium px-6 py-3 transition-all"
              >
                <span>Email us</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Grid: Company Info + Validated Contact Form */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-[#E9E9EC] bg-[#F7F7F9] p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#F3E6FC] text-[#9C2FF1] flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B0B0D]">
                    {COMPANY_INFO.name}
                  </h3>
                  <p className="text-xs font-medium text-[#6B6870]">
                    {COMPANY_INFO.founder.designation}: {COMPANY_INFO.founder.name}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm text-[#6B6870] leading-relaxed">
                {COMPANY_INFO.contact.locationFull}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {actions.map((action) => {
                const Icon = action.icon;
                return (
                  <a
                    key={action.label}
                    href={action.href}
                    target={action.external ? '_blank' : undefined}
                    rel={action.external ? 'noopener noreferrer' : undefined}
                    className="group flex items-center justify-between gap-4 rounded-xl border border-[#E9E9EC] bg-white p-4 transition-colors duration-200 hover:border-[#9C2FF1]/45 hover:bg-[#F5EEFF]"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[#F3E6FC] text-[#9C2FF1] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-xs font-semibold text-[#0B0B0D]">
                          {action.label}
                        </span>
                        <span className="block text-xs text-[#6B6870] truncate mt-0.5">
                          {action.value}
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#6B6870] group-hover:text-[#9C2FF1] shrink-0" />
                  </a>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
};
