import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Brain,
  CalendarCheck,
  CheckCircle2,
  Code2,
  Compass,
  Layers,
  Mail,
  MessageSquare,
  Rocket,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Utensils,
  Workflow,
  X,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/company';
import { PORTFOLIO_CATEGORIES, PortfolioCategory } from '../data/projects';
import { ProjectCard } from '../components/ProjectCard';
import { useReducedMotion } from '../hooks/useReducedMotion';

const WORK_FILTERS = [
  'All Categories',
  'Platforms & Mobile',
  'Commerce & Booking',
  'AI & Research',
] as const;

const DELIVERY_WORKFLOW = [
  {
    step: '01',
    title: 'Problem Framing',
    subtitle: 'Confidential Discovery',
    detail: 'Mapping user journeys, constraints, and core system requirements.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'System Design',
    subtitle: 'Modular Architecture',
    detail: 'Designing clean UI flows, APIs, and scalable data models.',
    icon: Layers,
  },
  {
    step: '03',
    title: 'Precision Build',
    subtitle: 'Full-Stack Engineering',
    detail: 'Developing mobile, web, and AI-enabled modules with clean code.',
    icon: Code2,
  },
  {
    step: '04',
    title: 'Launch & Evolve',
    subtitle: 'Verification & Growth',
    detail: 'Testing across devices and iterating as real-world needs expand.',
    icon: Rocket,
  },
];

export const OurWorkPage: React.FC = () => {
  const [filter, setFilter] = useState<(typeof WORK_FILTERS)[number]>('All Categories');
  const [selected, setSelected] = useState<PortfolioCategory | null>(null);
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
      setActiveStep((prev) => (prev + 1) % DELIVERY_WORKFLOW.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const filteredCategories = PORTFOLIO_CATEGORIES.filter((item) => {
    if (filter === 'All Categories') return true;
    if (filter === 'Platforms & Mobile') {
      return (
        item.mockupType === 'mobile' ||
        item.mockupType === 'hyperlocal' ||
        item.mockupType === 'business'
      );
    }
    if (filter === 'Commerce & Booking') {
      return item.mockupType === 'commerce' || item.mockupType === 'booking';
    }
    return item.mockupType === 'ai' || item.mockupType === 'research';
  });

  const row1Tags = [
    'Mobile Application Platforms',
    'E-Commerce Ecosystems',
    'Digital Booking Systems',
    'Hyperlocal Platforms',
    'AI-Powered Applications',
    'Mobile Application Platforms',
  ];

  const row2Tags = [
    'Intelligent Business Systems',
    'Confidential Architecture',
    'Exploratory R&D',
    'Cross-Platform Engineering',
    'User-Centered UX',
    'Intelligent Business Systems',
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
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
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
            <ShieldCheck className="w-3.5 h-3.5 text-[#9C2FF1]" />
            <span>Confidentiality-First Portfolio</span>
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="mt-6 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.1]"
          >
            <span className="block text-[#0B0B0D]">Solutions We&apos;ve</span>
            <span className="block text-[#9A9BA1] font-semibold mt-1">
              Worked On.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 }}
            className="mt-5 text-base sm:text-lg text-[#6B6870] max-w-2xl mx-auto leading-relaxed"
          >
            Exploring ideas and building digital solutions across industries and technology domains—presented by category to protect confidential client and internal project identities.
          </motion.p>
        </div>
      </section>

      {/* 2. Horizontal Scroll Parallax Tracks */}
      <section
        ref={horizontalRef}
        aria-label="Solution Categories"
        className="py-10 bg-white border-b border-[#E9E9EC] overflow-hidden space-y-3"
      >
        <motion.div
          style={reducedMotion ? undefined : { x: row1X }}
          className="flex items-center gap-3 w-max"
        >
          {row1Tags.map((tag, i) => (
            <span
              key={`work-r1-${i}`}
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
              key={`work-r2-${i}`}
              className="rounded-full border border-[#E9E9EC] bg-[#F5EEFF]/65 px-5 py-2 text-xs sm:text-sm font-medium text-[#352673] whitespace-nowrap hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40 transition-colors"
            >
              {tag}
            </span>
          ))}
        </motion.div>
      </section>

      {/* 3. Filterable Portfolio Categories Grid */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">
                Selected Work
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight">
                Project Categories &amp; Architectures
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {WORK_FILTERS.map((f) => {
                const isSelected = filter === f;
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={`relative rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors ${
                      isSelected
                        ? 'text-[#9C2FF1]'
                        : 'text-[#6B6870] hover:text-[#0B0B0D] hover:bg-[#F5EEFF]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="work-filter-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className="absolute inset-0 rounded-xl bg-[#F5EEFF] border border-[#9C2FF1]/40"
                      />
                    )}
                    <span className="relative z-10">{f}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Meditating Thinker + Brain Thought-Map Animation */}
          <div className="mb-14 rounded-3xl border border-[#E9E9EC] bg-[#F7F7F9]/70 p-6 sm:p-8 overflow-hidden">
            <div className="relative max-w-4xl mx-auto h-[340px] sm:h-[370px] flex items-center justify-center">
              {/* SVG Thought Lines Radiating from Brain */}
              <svg
                viewBox="0 0 800 340"
                className="absolute inset-0 w-full h-full pointer-events-none"
                fill="none"
                aria-hidden="true"
              >
                {[
                  'M400 135 C 320 110, 230 65, 130 65',
                  'M400 135 C 310 145, 220 175, 115 175',
                  'M400 135 C 320 200, 240 275, 145 275',
                  'M400 135 C 480 110, 570 65, 670 65',
                  'M400 135 C 490 145, 580 175, 685 175',
                  'M400 135 C 480 200, 560 275, 655 275',
                ].map((pathD, idx) => (
                  <React.Fragment key={idx}>
                    <path
                      d={pathD}
                      stroke="#E9E9EC"
                      strokeWidth="2"
                    />
                    <motion.path
                      d={pathD}
                      stroke="#9C2FF1"
                      strokeWidth="2"
                      strokeDasharray="8 12"
                      animate={reducedMotion ? undefined : { strokeDashoffset: [40, 0] }}
                      transition={{
                        duration: 1.8 + (idx % 3) * 0.3,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                    />
                  </React.Fragment>
                ))}
              </svg>

              {/* Center Meditating Guy with Glowing Brain */}
              <motion.div
                animate={reducedMotion ? undefined : { y: [0, -7, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="relative z-10 flex flex-col items-center"
              >
                <svg
                  viewBox="0 0 180 200"
                  className="w-40 sm:w-44 h-auto"
                  fill="none"
                  aria-label="Meditating thinker imagining mobile and AI applications"
                >
                  {/* Subtle Aura Ring */}
                  <motion.circle
                    cx="90"
                    cy="52"
                    r="38"
                    stroke="#9C2FF1"
                    strokeOpacity="0.22"
                    strokeWidth="1.5"
                    strokeDasharray="4 5"
                    animate={reducedMotion ? undefined : { rotate: 360 }}
                    transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                    style={{ transformOrigin: '90px 52px' }}
                  />

                  {/* Head */}
                  <circle cx="90" cy="54" r="24" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="2.2" />
                  <path d="M67 48 C70 28, 110 28, 113 48 C104 38, 76 38, 67 48 Z" fill="#0B0B0D" />

                  {/* Glowing Pulsing Brain Inside Head */}
                  <motion.g
                    animate={reducedMotion ? undefined : { scale: [0.95, 1.12, 0.95] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ transformOrigin: '90px 50px' }}
                  >
                    <circle cx="90" cy="50" r="11" fill="#F3E6FC" stroke="#9C2FF1" strokeWidth="1.6" />
                    <path
                      d="M84 50 C84 46, 90 45, 90 50 C90 45, 96 46, 96 50 C96 54, 90 55, 90 50 C90 55, 84 54, 84 50 Z"
                      fill="#9C2FF1"
                    />
                  </motion.g>

                  {/* Torso */}
                  <path
                    d="M64 86 C64 76, 116 76, 118 90 L114 136 L66 136 Z"
                    fill="#0B0B0D"
                  />

                  {/* Meditating Arms Resting on Knees */}
                  <path
                    d="M66 92 L46 128 L64 142"
                    stroke="#0B0B0D"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M114 92 L134 128 L116 142"
                    stroke="#0B0B0D"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Cross-Legged Lotus Pose */}
                  <path
                    d="M52 146 C52 134, 90 134, 128 146 C136 156, 124 166, 90 166 C56 166, 44 156, 52 146 Z"
                    fill="#6B6870"
                    stroke="#0B0B0D"
                    strokeWidth="2"
                  />
                  <circle cx="58" cy="144" r="5" fill="#F4F4F6" stroke="#0B0B0D" strokeWidth="1.5" />
                  <circle cx="122" cy="144" r="5" fill="#F4F4F6" stroke="#0B0B0D" strokeWidth="1.5" />

                  {/* Meditation Shadow */}
                  <ellipse cx="90" cy="182" rx="46" ry="6" fill="#E9E9EC" />
                </svg>
              </motion.div>

              {/* Floating App Concept Nodes Connected to Brain */}
              {[
                { label: 'Zomato-Style Food App', sub: 'Delivery & Discovery', icon: Utensils, pos: 'top-3 left-2 sm:left-8', filterTarget: 'Platforms & Mobile' as const },
                { label: 'Swiggy-Style Hyperlocal', sub: 'Live Partner Dispatch', icon: Smartphone, pos: 'top-1/2 -translate-y-1/2 left-0 sm:left-4', filterTarget: 'Platforms & Mobile' as const },
                { label: 'E-Commerce Apps', sub: 'Marketplace & Cart', icon: ShoppingBag, pos: 'bottom-3 left-2 sm:left-10', filterTarget: 'Commerce & Booking' as const },
                { label: 'ChatGPT / AI Agents', sub: 'Generative AI Flows', icon: Bot, pos: 'top-3 right-2 sm:right-8', filterTarget: 'AI & Research' as const },
                { label: 'Booking Platforms', sub: 'Real-Time Scheduling', icon: CalendarCheck, pos: 'top-1/2 -translate-y-1/2 right-0 sm:right-4', filterTarget: 'Commerce & Booking' as const },
                { label: 'Neural & R&D', sub: 'Brain & Future Tech', icon: Brain, pos: 'bottom-3 right-2 sm:right-10', filterTarget: 'AI & Research' as const },
              ].map((node, idx) => {
                const NodeIcon = node.icon;
                return (
                  <motion.button
                    key={node.label}
                    type="button"
                    onClick={() => setFilter(node.filterTarget)}
                    animate={reducedMotion ? undefined : { y: [0, idx % 2 === 0 ? -5 : 5, 0] }}
                    transition={{ duration: 3 + idx * 0.4, repeat: Infinity, ease: 'easeInOut' }}
                    whileHover={{ scale: 1.05 }}
                    className={`absolute ${node.pos} z-20 flex items-center gap-2.5 rounded-2xl border border-[#E9E9EC] bg-white hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/50 px-3 py-2 shadow-sm transition-colors text-left`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-[#F3E6FC] text-[#9C2FF1] flex items-center justify-center shrink-0">
                      <NodeIcon className="w-4 h-4" />
                    </div>
                    <div className="hidden md:block">
                      <div className="text-xs font-bold text-[#0B0B0D] leading-tight">
                        {node.label}
                      </div>
                      <div className="text-[10px] text-[#6B6870]">{node.sub}</div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCategories.map((item, idx) => (
              <ProjectCard
                key={item.id}
                item={item}
                index={idx}
                onSelect={setSelected}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Animated Delivery Workflow */}
      <section className="py-20 sm:py-24 bg-[#F7F7F9] border-b border-[#E9E9EC]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">
                Execution Workflow
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight">
                How Solutions Move From Concept to Launch
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E9E9EC] bg-white px-4 py-2 text-xs font-medium text-[#6B6870]">
              <Workflow className="w-4 h-4 text-[#9C2FF1]" />
              <span>Interactive 4-Stage Pipeline</span>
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
              {DELIVERY_WORKFLOW.map((node, idx) => {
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

      {/* 5. Vertical Scroll-Driven Confidentiality & Quality Standards */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">
                Engineering Standards
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight">
                Confidentiality &amp; Craft in Every Build
              </h2>
              <p className="text-base text-[#6B6870] leading-relaxed">
                We respect every partner&apos;s privacy while maintaining transparent engineering standards.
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
                  label: '01 · Privacy First',
                  title: 'Non-Disclosure by Default',
                  body: 'Private client names, internal business metrics, and proprietary project identities are never published without explicit consent.',
                },
                {
                  label: '02 · Honest Scope',
                  title: 'Clear Distinction of R&D',
                  body: 'Exploratory research and early prototypes are always presented transparently as R&D rather than finished commercial products.',
                },
                {
                  label: '03 · Maintainable Code',
                  title: 'Modular Architecture',
                  body: 'Every mobile app, web platform, and AI workflow is structured with clean TypeScript/Python foundations for long-term evolution.',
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

      {/* 6. Bottom CTA */}
      <section className="py-20 sm:py-24 bg-[#F7F7F9]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#0B0B0D] tracking-tight">
            Have a Solution in Mind?
          </h2>
          <p className="mt-4 text-base text-[#6B6870] max-w-xl mx-auto">
            Let&apos;s discuss your requirements and design the right architecture together.
          </p>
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

      {/* Category Details Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0D]/55 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-2xl border border-[#E9E9EC] bg-white p-6 sm:p-8 shadow-xl"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="absolute top-5 right-5 w-9 h-9 rounded-lg border border-[#E9E9EC] bg-white flex items-center justify-center text-[#6B6870] hover:text-[#0B0B0D] hover:bg-[#F5EEFF]"
                aria-label="Close details"
              >
                <X className="w-4 h-4" />
              </button>

              <span className="inline-flex items-center rounded-full bg-[#F3E6FC] px-3 py-1 text-xs font-semibold text-[#352673]">
                {selected.techCategory}
              </span>

              <h3 className="mt-3 font-display text-2xl font-bold text-[#0B0B0D]">
                {selected.category}
              </h3>

              <p className="mt-3 text-sm sm:text-base text-[#6B6870] leading-relaxed">
                {selected.description}
              </p>

              <div className="mt-4 rounded-xl bg-[#F7F7F9] border border-[#E9E9EC] p-3.5 text-xs text-[#6B6870]">
                {selected.scopeNote}
              </div>

              <ul className="mt-5 space-y-2">
                {selected.highlights.map((h) => (
                  <li
                    key={h}
                    className="flex items-center gap-2 text-sm text-[#6B6870]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#9C2FF1] shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 pt-5 border-t border-[#E9E9EC] flex items-center justify-between gap-3">
                <a
                  href={COMPANY_INFO.contact.emailHref}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-sm font-medium px-5 py-2.5 transition-colors"
                >
                  <span>Discuss This Category</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="text-sm font-medium text-[#6B6870] hover:text-[#0B0B0D] px-3 py-2"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};
