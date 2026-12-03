import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Brain,
  Code2,
  Cpu,
  Globe,
  Layers,
  Mail,
  MessageSquare,
  Plus,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Workflow,
  X,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/company';
import { TECHNOLOGY_SERVICES } from '../data/services';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const ServicesPage: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number>(0);
  const timelineRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress: timelineProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 60%'],
  });
  const timelineScaleY = useSpring(timelineProgress, {
    stiffness: 120,
    damping: 24,
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const domains = [
    { title: 'AI & Assistants', icon: Sparkles, tag: 'Applied AI' },
    { title: 'FinTech & Billing', icon: Code2, tag: 'Platforms' },
    { title: 'Healthcare & Neuro', icon: Brain, tag: 'R&D' },
    { title: 'Booking Systems', icon: Layers, tag: 'Scheduling' },
    { title: 'Hyperlocal Services', icon: Globe, tag: 'Location-Aware' },
    { title: 'Automation', icon: Workflow, tag: 'Workflows' },
    { title: 'E-Commerce', icon: ShoppingBag, tag: 'Marketplaces' },
    { title: 'Emerging Tech', icon: Cpu, tag: 'Experimental' },
  ];

  const techStack = [
    { name: 'React & TypeScript', tag: 'Web & UI', icon: Code2 },
    { name: 'React Native', tag: 'iOS & Android', icon: Smartphone },
    { name: 'Python & FastAPI', tag: 'AI & Backend', icon: Sparkles },
    { name: 'Node.js & Next.js', tag: 'Full-Stack', icon: Globe },
    { name: 'Tailwind & Motion', tag: 'Design Systems', icon: Layers },
    { name: 'Neural & Signal R&D', tag: 'Exploratory', icon: Activity },
  ];

  const resourceLinks = [
    { label: 'Explore Our Portfolio Categories', to: '/#our-work' },
    { label: 'INMY Innovation & R&D Lab', to: '/#innovation' },
    { label: 'Our 5-Step Development Process', to: '/#process' },
    { label: 'About INMY & Founder Sivasudhan E', to: '/about' },
    { label: 'Open Positions & Careers', to: '/#careers' },
    { label: 'Frequently Asked Questions', to: '/#faq' },
    { label: 'Start a Conversation With Us', to: '/#contact' },
  ];

  return (
    <main className="bg-white text-[#0B0B0D]">
      {/* 1. Services Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#E9E9EC] bg-[#F7F7F9] pt-16 sm:pt-24 pb-0">
        <div
          className="pointer-events-none absolute inset-0 opacity-65"
          style={{
            backgroundSize: '56px 56px',
            backgroundImage:
              'linear-gradient(to right, rgba(156,47,241,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(156,47,241,0.05) 1px, transparent 1px)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight leading-[1.1]">
                <span className="block text-[#0B0B0D]">Software, AI &amp; App</span>
                <span className="block text-[#9A9BA1] font-semibold mt-1">
                  Engineering at INMY
                </span>
              </h1>

              <div className="pt-1">
                <Link
                  to="/#contact"
                  className="inline-flex items-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-sm font-semibold px-6 py-3 transition-colors shadow-sm"
                >
                  <span>Discuss Your Project</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 lg:pl-8 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#F3E6FC] text-[#9C2FF1] flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <p className="text-base text-[#6B6870] leading-relaxed">
                Your software, mobile, and AI requirements handled with thoughtful architecture, clean design, and disciplined engineering.
              </p>
            </div>
          </div>

          {/* Bottom Center Lavender Aura + Phone Frame Peeking Up */}
          <div className="mt-12 flex justify-center relative">
            <div
              className="w-72 h-36 rounded-t-full bg-[#F3E6FC] flex items-end justify-center pt-6 overflow-hidden border border-b-0 border-[#E9E9EC]"
            >
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="w-44 h-28 rounded-t-2xl border border-b-0 border-[#D6D6DA] bg-white shadow-md p-3"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-[#0B0B0D]">INMY Studio</span>
                  <span className="w-2 h-2 rounded-full bg-[#9C2FF1]" />
                </div>
                <div className="h-3 w-3/4 rounded bg-[#F5EEFF] mb-1.5" />
                <div className="h-3 w-1/2 rounded bg-[#F7F7F9]" />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Perks & Engineering Timeline */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6B6870]">
                LEVEL UP WITH OUR <span className="text-[#9C2FF1]">CAPABILITIES</span>
              </p>
            </div>
            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight leading-snug">
                We&apos;re your go-to team for intelligent software that drives real impact!
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Phone/Dashboard Preview */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#E9E9EC] bg-[#F7F7F9] p-8 flex items-center justify-center">
                <div className="w-60 rounded-3xl border border-[#D6D6DA] bg-white p-4 shadow-md space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-[#E9E9EC]">
                    <span className="text-xs font-bold text-[#0B0B0D]">INMY Engineering</span>
                    <span className="rounded-full bg-[#F3E6FC] text-[#9C2FF1] text-[10px] font-semibold px-2 py-0.5">
                      Custom
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#0B0B0D] text-white p-3">
                    <span className="text-[10px] text-[#9A9BA1]">Architecture</span>
                    <div className="text-xs font-semibold mt-0.5">Scalable &amp; Modular</div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-9 rounded-lg bg-[#F5EEFF] border border-[#9C2FF1]/20 px-3 flex items-center text-[11px] font-medium text-[#0B0B0D]">
                      Mobile · Web · AI
                    </div>
                    <div className="h-9 rounded-lg bg-[#F7F7F9] border border-[#E9E9EC] px-3 flex items-center text-[11px] text-[#6B6870]">
                      User-Centered UX
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Scroll-Driven Vertical Timeline */}
            <div
              ref={timelineRef}
              className="lg:col-span-7 relative pl-8 space-y-6 border-l border-[#E9E9EC] ml-3"
            >
              <motion.div
                style={reducedMotion ? undefined : { scaleY: timelineScaleY }}
                className="absolute -left-px top-0 bottom-0 w-[2px] origin-top bg-[#9C2FF1]"
                aria-hidden="true"
              />

              {[
                {
                  title: 'Custom Software Solutions',
                  active: true,
                  body: 'INMY builds applications tailored to your specific operational needs—not generic templates. Whether you need a mobile app, web platform, or intelligent business system, we engineer for clarity and reliability.',
                },
                {
                  title: 'Cross-Platform Mobile Engineering',
                  active: false,
                  body: 'Android, iOS, and React Native applications crafted for responsive performance, real-time sync, and intuitive everyday usability.',
                },
                {
                  title: 'AI & Automation Integration',
                  active: false,
                  body: 'Embedding practical machine learning, intelligent assistants, and automated workflows directly into your digital products.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="relative rounded-xl p-4 -ml-2 transition-colors duration-200 hover:bg-[#F5EEFF]"
                >
                  <span
                    className={`absolute -left-[33px] top-5 w-4 h-4 rounded border-2 flex items-center justify-center bg-white ${
                      item.active ? 'border-[#9C2FF1]' : 'border-[#D6D6DA]'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        item.active ? 'bg-[#9C2FF1]' : 'bg-[#9A9BA1]'
                      }`}
                    />
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#9C2FF1]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-[#6B6870] leading-relaxed">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR DOMAINS (4x2 Grid) */}
      <section className="py-20 sm:py-24 bg-[#F7F7F9] border-b border-[#E9E9EC]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6B6870]">
            OUR <span className="text-[#9C2FF1]">DOMAINS</span>
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight uppercase">
            TECHNOLOGY SERVICES FOR DIVERSE PLATFORMS
          </h2>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {domains.map((dom, idx) => {
              const Icon = dom.icon;
              return (
                <motion.div
                  key={dom.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={reducedMotion ? undefined : { y: -4 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.35, delay: (idx % 4) * 0.05 }}
                  className="group relative rounded-2xl border border-[#E9E9EC] bg-[#0B0B0D] text-white p-6 h-48 flex flex-col justify-between overflow-hidden transition-colors duration-200 hover:border-[#9C2FF1]"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#9C2FF1]/20 text-[#F3E6FC] flex items-center justify-center group-hover:bg-[#9C2FF1] transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-medium text-[#9A9BA1]">
                      {dom.tag}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">
                    {dom.title}
                  </h3>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. WHAT YOU WOULD GET WITH US (Device Visual + Numbered Accordion) */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight mb-12">
            What you would get with us
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Dynamic Preview Card */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="rounded-2xl bg-[#0B0B0D] text-white p-8 sm:p-10 min-h-[380px] flex flex-col justify-between border border-[#E9E9EC] shadow-lg">
                <div>
                  <span className="text-xs font-mono text-[#9C2FF1] uppercase tracking-widest">
                    Service {TECHNOLOGY_SERVICES[openIndex]?.number || '01'}
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-bold text-white">
                    {TECHNOLOGY_SERVICES[openIndex]?.title}
                  </h3>
                  <p className="mt-3 text-sm text-[#9A9BA1] leading-relaxed">
                    {TECHNOLOGY_SERVICES[openIndex]?.details}
                  </p>
                </div>

                <div className="mt-8 pt-5 border-t border-white/10 flex flex-wrap gap-2">
                  {TECHNOLOGY_SERVICES[openIndex]?.deliverables.map((d) => (
                    <span
                      key={d}
                      className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white"
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Numbered Accordion */}
            <div className="lg:col-span-7 divide-y divide-[#E9E9EC] border-y border-[#E9E9EC]">
              {TECHNOLOGY_SERVICES.map((service, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div
                    key={service.id}
                    className="py-5 px-3 -mx-3 rounded-xl transition-colors duration-200 hover:bg-[#F5EEFF]/75"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 text-left group focus:outline-none"
                    >
                      <span
                        className={`font-display text-lg sm:text-xl font-bold transition-colors ${
                          isOpen
                            ? 'text-[#9C2FF1]'
                            : 'text-[#0B0B0D] group-hover:text-[#9C2FF1]'
                        }`}
                      >
                        {idx + 1}. {service.title}
                      </span>
                      <span
                        className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                          isOpen
                            ? 'border-[#9C2FF1] bg-[#F5EEFF] text-[#9C2FF1]'
                            : 'border-[#E9E9EC] bg-white text-[#0B0B0D]'
                        }`}
                      >
                        {isOpen ? (
                          <X className="w-3.5 h-3.5" />
                        ) : (
                          <Plus className="w-3.5 h-3.5" />
                        )}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <p className="pt-3 text-sm sm:text-[15px] text-[#6B6870] leading-relaxed pr-8">
                            {service.details}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. 3-Column Purple Gradient Feature Cards */}
      <section className="py-20 sm:py-24 bg-[#F7F7F9] border-b border-[#E9E9EC]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight">
              Take Your Ideas from Concept to Reality — The Smart Way
            </h2>
            <p className="mt-3 text-base text-[#6B6870]">
              From architecture and interface design to production engineering and AI integration.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Mobile App Engineering',
                desc: 'Android, iOS, and React Native apps engineered for speed, intuitive navigation, and real-time responsiveness.',
                cta: 'Discuss Mobile App',
                href: COMPANY_INFO.contact.emailHref,
              },
              {
                title: 'Web & SaaS Platforms',
                desc: 'Modern responsive web applications, multi-user dashboards, and digital commerce ecosystems built to scale.',
                cta: 'In WhatsApp',
                href: COMPANY_INFO.contact.whatsappHref,
                external: true,
              },
              {
                title: 'AI & Intelligent Systems',
                desc: 'Practical machine learning, AI assistants, and workflow automation integrated cleanly into your software.',
                cta: 'Explore AI Solutions',
                href: '/#innovation',
                isRoute: true,
              },
            ].map((card) => (
              <div
                key={card.title}
                className="flex flex-col items-center gap-5"
              >
                <div className="w-full rounded-2xl bg-gradient-to-br from-[#352673] to-[#9C2FF1] text-white p-7 sm:p-8 min-h-[260px] flex flex-col justify-between shadow-md">
                  <div>
                    <h3 className="font-display text-xl font-bold">
                      {card.title}
                    </h3>
                    <div className="my-4 h-px bg-white/25" />
                    <p className="text-sm text-white/90 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>

                {card.isRoute ? (
                  <Link
                    to={card.href}
                    className="inline-flex items-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-xs font-semibold px-5 py-2.5 transition-colors"
                  >
                    <span>{card.cta}</span>
                  </Link>
                ) : (
                  <a
                    href={card.href}
                    target={card.external ? '_blank' : undefined}
                    rel={card.external ? 'noopener noreferrer' : undefined}
                    className={`inline-flex items-center gap-2 rounded-full text-white text-xs font-semibold px-5 py-2.5 transition-colors ${
                      card.external
                        ? 'bg-[#22C55E] hover:bg-[#16A34A]'
                        : 'bg-[#0B0B0D] hover:bg-[#9C2FF1]'
                    }`}
                  >
                    <span>{card.cta}</span>
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. OUR TECHNOLOGIES (2-Column Sticky Left + Tech Stack List) */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="rounded-3xl border border-[#E9E9EC] bg-[#F7F7F9]/60 p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">
                OUR TECHNOLOGIES
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight leading-snug">
                Supercharge Innovation with{' '}
                <span className="text-[#9A9BA1] font-semibold">Modern Next-Gen Technologies!</span>
              </h2>
              <p className="text-sm sm:text-base text-[#6B6870] leading-relaxed">
                Our engineering stack spans modern frontend frameworks, cross-platform mobile ecosystems, scalable backend APIs, and applied AI tooling.
              </p>
              <div className="pt-2">
                <Link
                  to="/#contact"
                  className="inline-flex items-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-sm font-semibold px-6 py-3 transition-colors"
                >
                  <span>Start a Conversation</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-3">
              {techStack.map((tech) => {
                const Icon = tech.icon;
                return (
                  <div
                    key={tech.name}
                    className="flex items-center justify-between gap-4 rounded-xl border border-[#E9E9EC] bg-white px-5 py-3.5 transition-colors duration-200 hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-[#F3E6FC] text-[#9C2FF1] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-display text-base font-bold text-[#0B0B0D]">
                        {tech.name}
                      </span>
                    </div>
                    <span className="text-xs text-[#6B6870]">{tech.tag}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 7. RESOURCES / FURTHER READING */}
      <section className="py-16 sm:py-20 bg-[#F7F7F9] border-b border-[#E9E9EC]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">
            RESOURCES
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-[#0B0B0D] tracking-tight">
            Explore More at INMY
          </h2>
          <p className="mt-2 text-sm text-[#6B6870]">
            Navigate directly to our portfolio categories, innovation lab, or open positions.
          </p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {resourceLinks.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="rounded-xl border border-[#E9E9EC] bg-white px-5 py-4 text-sm font-semibold text-[#0B0B0D] transition-colors duration-200 hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40 hover:text-[#9C2FF1]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. BOTTOM CENTERED CONTACT CTA */}
      <section className="py-20 sm:py-28 bg-white">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9C2FF1]">
            CONTACT US
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold text-[#0B0B0D] tracking-tight leading-tight">
            We Build Your Vision
            <br />
            <span className="text-[#9A9BA1] font-semibold">with Precision</span>
          </h2>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href={COMPANY_INFO.contact.emailHref}
              className="inline-flex items-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-sm font-semibold px-6 py-3 transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>Email Us</span>
            </a>

            <a
              href={COMPANY_INFO.contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#22C55E] hover:bg-[#16A34A] text-white text-sm font-semibold px-6 py-3 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>In WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
};
