import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Compass,
  FileText,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Rocket,
  Workflow,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/company';
import { ContactForm } from '../components/ContactForm';
import { useReducedMotion } from '../hooks/useReducedMotion';

const ENGAGEMENT_WORKFLOW = [
  {
    step: '01',
    title: 'Share Your Idea',
    subtitle: 'Email, Form, Call or WhatsApp',
    detail: 'Tell us about your requirements, product goals, or research question.',
    icon: Mail,
  },
  {
    step: '02',
    title: 'Initial Review',
    subtitle: 'Technical & Scope Clarity',
    detail: 'We review feasibility, architecture options, and key deliverables.',
    icon: FileText,
  },
  {
    step: '03',
    title: 'Discovery Call',
    subtitle: 'Direct Discussion',
    detail: 'Align on user flows, technology stack, and realistic milestones.',
    icon: Compass,
  },
  {
    step: '04',
    title: 'Kickoff & Build',
    subtitle: 'Structured Execution',
    detail: 'Move into design, engineering, and iterative delivery together.',
    icon: Rocket,
  },
];

export const ContactPage: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const reducedMotion = useReducedMotion();

  const horizontalRef = useRef<HTMLElement>(null);
  const verticalRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: hProgress } = useScroll({
    target: horizontalRef,
    offset: ['start end', 'end start'],
  });
  const row1X = useTransform(hProgress, [0, 1], [40, -160]);
  const row2X = useTransform(hProgress, [0, 1], [-160, 40]);

  const { scrollYProgress: vProgress } = useScroll({
    target: verticalRef,
    offset: ['start 75%', 'end 60%'],
  });
  const verticalScaleY = useSpring(vProgress, { stiffness: 120, damping: 24 });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % ENGAGEMENT_WORKFLOW.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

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

  const row1Tags = [
    'Mobile App Development',
    'Web Platforms',
    'AI & Machine Learning',
    'Custom Software',
    'UI/UX Design',
    'Mobile App Development',
  ];

  const row2Tags = [
    'Intelligent Automation',
    'Research & Prototyping',
    'Technology Consulting',
    'SaaS Architecture',
    'Direct Collaboration',
    'Intelligent Automation',
  ];

  return (
    <main className="bg-white text-[#0B0B0D] overflow-hidden">
      {/* 1. Hero Banner */}
      <section className="relative border-b border-[#E9E9EC] bg-[#F7F7F9] py-20 sm:py-28 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-65"
          style={{
            backgroundSize: '56px 56px',
            backgroundImage:
              'linear-gradient(to right, rgba(156,47,241,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(156,47,241,0.05) 1px, transparent 1px)',
          }}
          aria-hidden="true"
        />

        {!reducedMotion && (
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <motion.div
              animate={{ y: ['-10%', '110%'] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: 'linear' }}
              className="absolute left-[18%] top-0 w-px h-20 bg-gradient-to-b from-transparent via-[#9C2FF1] to-transparent"
            />
            <motion.div
              animate={{ y: ['110%', '-10%'] }}
              transition={{ duration: 7.5, repeat: Infinity, ease: 'linear' }}
              className="absolute right-[20%] top-0 w-px h-20 bg-gradient-to-b from-transparent via-[#9C2FF1]/70 to-transparent"
            />
          </div>
        )}

        <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 rounded-full bg-[#F3E6FC] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#352673]"
          >
            <Mail className="w-3.5 h-3.5 text-[#9C2FF1]" />
            <span>Contact INMY</span>
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="mt-6 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.1]"
          >
            <span className="block text-[#0B0B0D]">Have an Idea?</span>
            <span className="block text-[#9A9BA1] font-semibold mt-1">
              Let&apos;s Connect.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 }}
            className="mt-5 text-base sm:text-lg text-[#6B6870] max-w-2xl mx-auto leading-relaxed"
          >
            Tell us about your idea, business requirements or technology challenges. Let&apos;s explore how we can build something meaningful together.
          </motion.p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href={COMPANY_INFO.contact.phoneHref}
              className="inline-flex items-center gap-2 rounded-full bg-[#9C2FF1] hover:bg-[#8722D9] text-white text-sm font-semibold px-6 py-3 shadow-[0_8px_22px_rgba(156,47,241,0.28)] transition-all"
            >
              <span>Call {COMPANY_INFO.contact.phoneDisplay}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={COMPANY_INFO.contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#22C55E] hover:bg-[#16A34A] text-white text-sm font-semibold px-6 py-3 transition-all"
            >
              <span>WhatsApp us</span>
            </a>
          </div>
        </div>
      </section>

      {/* 2. Horizontal Scroll Parallax Tracks */}
      <section
        ref={horizontalRef}
        aria-label="Conversation Topics"
        className="py-10 bg-white border-b border-[#E9E9EC] overflow-hidden space-y-3"
      >
        <motion.div
          style={reducedMotion ? undefined : { x: row1X }}
          className="flex items-center gap-3 w-max"
        >
          {row1Tags.map((tag, i) => (
            <span
              key={`con-r1-${i}`}
              className="rounded-full border border-[#E9E9EC] bg-[#F7F7F9] px-5 py-2 text-xs sm:text-sm font-medium text-[#0B0B0D] whitespace-nowrap hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40 transition-colors"
            >
              {tag}
            </span>
          ))}
        </motion.div>

        <motion.div
          style={reducedMotion ? undefined : { x: row2X }}
          className="flex items-center gap-3 w-max"
        >
          {row2Tags.map((tag, i) => (
            <span
              key={`con-r2-${i}`}
              className="rounded-full border border-[#E9E9EC] bg-[#F5EEFF]/65 px-5 py-2 text-xs sm:text-sm font-medium text-[#352673] whitespace-nowrap hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40 transition-colors"
            >
              {tag}
            </span>
          ))}
        </motion.div>
      </section>

      {/* 3. Main Contact Form & Company Info Grid */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Info & Quick Actions */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl border border-[#E9E9EC] bg-[#F7F7F9] p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#F3E6FC] text-[#9C2FF1] flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#0B0B0D]">
                      {COMPANY_INFO.name}
                    </h2>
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

            {/* Right Validated Contact Form */}
            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Animated Engagement Workflow */}
      <section className="py-20 sm:py-24 bg-[#F7F7F9] border-b border-[#E9E9EC]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">
                What Happens Next
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight">
                From First Message to Building Together
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E9E9EC] bg-white px-4 py-2 text-xs font-medium text-[#6B6870]">
              <Workflow className="w-4 h-4 text-[#9C2FF1]" />
              <span>4-Step Enquiry Workflow</span>
            </div>
          </div>

          <div className="relative">
            <div
              className="hidden lg:block absolute top-14 left-12 right-12 h-0.5 bg-[#E9E9EC] overflow-hidden"
              aria-hidden="true"
            >
              {!reducedMotion && (
                <motion.div
                  animate={{ x: ['-25%', '100%'] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: 'linear' }}
                  className="w-1/4 h-full bg-gradient-to-r from-transparent via-[#9C2FF1] to-transparent"
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 relative z-10">
              {ENGAGEMENT_WORKFLOW.map((node, idx) => {
                const Icon = node.icon;
                const isActive = activeStep === idx;

                return (
                  <motion.button
                    key={node.step}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    whileHover={reducedMotion ? undefined : { y: -4 }}
                    className={`text-left rounded-2xl border p-6 transition-all duration-200 flex flex-col justify-between ${
                      isActive
                        ? 'border-[#9C2FF1] bg-[#F5EEFF] shadow-[0_10px_28px_rgba(156,47,241,0.12)]'
                        : 'border-[#E9E9EC] bg-white hover:bg-[#F5EEFF]/70 hover:border-[#9C2FF1]/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-5">
                        <div
                          className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                            isActive
                              ? 'bg-[#9C2FF1] text-white'
                              : 'bg-[#F3E6FC] text-[#9C2FF1]'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="font-mono text-xs font-bold text-[#9C2FF1]">
                          STEP {node.step}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#0B0B0D]">
                        {node.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[#9C2FF1]">
                        {node.subtitle}
                      </p>
                      <p className="mt-3 text-sm text-[#6B6870] leading-relaxed">
                        {node.detail}
                      </p>
                    </div>

                    <div className="mt-5 h-1 w-full rounded-full bg-[#E9E9EC] overflow-hidden">
                      <motion.div
                        initial={{ width: '0%' }}
                        animate={{ width: isActive ? '100%' : '25%' }}
                        transition={{ duration: 0.45 }}
                        className="h-full rounded-full bg-[#9C2FF1]"
                      />
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Vertical Scroll-Driven Collaboration Principles */}
      <section className="py-20 sm:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">
                Direct Access
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight">
                Clear Communication Without Gatekeepers
              </h2>
              <p className="text-base text-[#6B6870] leading-relaxed">
                Every enquiry goes directly to INMY&apos;s leadership and engineering team.
              </p>
            </div>

            <div
              ref={verticalRef}
              className="lg:col-span-7 relative pl-8 space-y-6 border-l border-[#E9E9EC] ml-3"
            >
              <motion.div
                style={reducedMotion ? undefined : { scaleY: verticalScaleY }}
                className="absolute -left-px top-0 bottom-0 w-[2px] origin-top bg-[#9C2FF1]"
                aria-hidden="true"
              />

              {[
                {
                  label: '01 · Direct Channels',
                  title: 'Call, Email, or WhatsApp',
                  body: 'Reach out using the channel most convenient for you—with no automated ticket maze.',
                },
                {
                  label: '02 · Practical Guidance',
                  title: 'Honest Technical Feedback',
                  body: 'We share candid recommendations on scope, architecture, and feasibility before any work begins.',
                },
                {
                  label: '03 · Tamil Nadu Roots',
                  title: 'Based in Vavipalayam, Tamil Nadu',
                  body: 'Collaborating locally across Tamil Nadu and remotely with partners everywhere.',
                },
              ].map((block, idx) => (
                <motion.div
                  key={block.label}
                  initial={{ opacity: 0, x: 16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className="relative rounded-2xl border border-[#E9E9EC] bg-[#F7F7F9]/60 p-6 -ml-2 transition-colors duration-200 hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40"
                >
                  <span className="absolute -left-[33px] top-7 w-4 h-4 rounded border-2 border-[#9C2FF1] bg-white flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9C2FF1]" />
                  </span>
                  <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#9C2FF1]">
                    {block.label}
                  </span>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#0B0B0D]">
                    {block.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#6B6870] leading-relaxed">
                    {block.body}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
