import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Brain,
  Building2,
  CalendarCheck,
  CheckCircle2,
  GraduationCap,
  HeartPulse,
  Mail,
  MapPin,
  MessageSquare,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/company';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface IndustryItem {
  id: string;
  title: string;
  group: 'Software & Platforms' | 'AI & Automation' | 'Research & Emerging';
  description: string;
  capabilities: string[];
  icon: React.FC<{ className?: string }>;
}

const INDUSTRIES: IndustryItem[] = [
  {
    id: 'healthcare',
    title: 'Healthcare & Life Sciences',
    group: 'Software & Platforms',
    description:
      'Patient-centric mobile apps, appointment scheduling systems, and clinical workflow tools designed for clarity and reliability.',
    capabilities: [
      'Appointment & Telehealth Flows',
      'Patient Companion Mobile Apps',
      'Operational Clinic Dashboards',
    ],
    icon: HeartPulse,
  },
  {
    id: 'neuroscience',
    title: 'Neuroscience & Cognitive Tech',
    group: 'Research & Emerging',
    description:
      'Exploratory research in EEG signal processing concepts, neural data visualization, and human-computer interaction.',
    capabilities: [
      'EEG Signal Processing Concepts',
      'Neural Data Analysis Tools',
      'Cognitive HCI Prototypes',
    ],
    icon: Brain,
  },
  {
    id: 'ecommerce',
    title: 'E-Commerce & Marketplaces',
    group: 'Software & Platforms',
    description:
      'Modern digital storefronts, multi-vendor marketplace platforms, inventory workflows, and streamlined checkout experiences.',
    capabilities: [
      'Multi-Vendor Catalog Systems',
      'Mobile Shopping Applications',
      'Order & Inventory Tracking',
    ],
    icon: ShoppingBag,
  },
  {
    id: 'hyperlocal',
    title: 'Hyperlocal & On-Demand Services',
    group: 'Software & Platforms',
    description:
      'Location-aware service discovery, partner matching, and real-time operational coordination for regional service networks.',
    capabilities: [
      'Proximity Service Discovery',
      'Partner & Customer Apps',
      'Live Dispatch & Status Sync',
    ],
    icon: MapPin,
  },
  {
    id: 'booking',
    title: 'Digital Booking & Hospitality',
    group: 'Software & Platforms',
    description:
      'Real-time slot availability, reservation management, and automated notification systems for service businesses.',
    capabilities: [
      'Calendar & Slot Coordination',
      'Automated Confirmations',
      'Provider Management Portals',
    ],
    icon: CalendarCheck,
  },
  {
    id: 'enterprise',
    title: 'Enterprise & Operations',
    group: 'AI & Automation',
    description:
      'Custom internal platforms, role-based dashboards, and intelligent workflow automation tailored to organizational processes.',
    capabilities: [
      'Custom Internal Platforms',
      'Workflow & Process Automation',
      'Unified Reporting Dashboards',
    ],
    icon: Building2,
  },
  {
    id: 'fintech',
    title: 'FinTech & Commerce Systems',
    group: 'AI & Automation',
    description:
      'Clean financial tracking interfaces, billing workflows, and automated reconciliation tools built with reliability in mind.',
    capabilities: [
      'Billing & Invoice Workflows',
      'Transaction Dashboards',
      'Automated Data Pipelines',
    ],
    icon: Wallet,
  },
  {
    id: 'edtech',
    title: 'Education & Research Platforms',
    group: 'Software & Platforms',
    description:
      'Interactive learning portals, assessment workflows, and knowledge-sharing platforms for institutions and teams.',
    capabilities: [
      'Interactive Learning Portals',
      'Progress & Assessment Tracking',
      'Mobile & Web Accessibility',
    ],
    icon: GraduationCap,
  },
  {
    id: 'logistics',
    title: 'Logistics & Mobility',
    group: 'AI & Automation',
    description:
      'Fleet coordination interfaces, route status tracking, and partner companion applications for movement and delivery.',
    capabilities: [
      'Real-Time Status Tracking',
      'Partner Companion Apps',
      'Dispatch & Coordination Tools',
    ],
    icon: Truck,
  },
  {
    id: 'ai-products',
    title: 'AI-First Digital Products',
    group: 'AI & Automation',
    description:
      'Intelligent assistants, document triage workflows, and generative AI interfaces embedded directly into modern software.',
    capabilities: [
      'Context-Aware AI Assistants',
      'Automated Document Triage',
      'Human-in-the-Loop Workflows',
    ],
    icon: Sparkles,
  },
];

const FILTERS = [
  'All Industries',
  'Software & Platforms',
  'AI & Automation',
  'Research & Emerging',
] as const;

export const IndustriesPage: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<(typeof FILTERS)[number]>('All Industries');
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryItem | null>(null);
  const reducedMotion = useReducedMotion();

  const sectorSectionRef = useRef<HTMLElement>(null);
  const sectorInView = useInView(sectorSectionRef, { once: true, amount: 0.15 });
  const [sectorPhase, setSectorPhase] = useState<'idle' | 'plane' | 'carSkid' | 'doorOpen' | 'walking' | 'drawing' | 'shooting' | 'blasting' | 'revealed'>(() =>
    reducedMotion ? 'revealed' : 'idle'
  );
  const [sectorRunKey, setSectorRunKey] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      setSectorPhase('revealed');
      return;
    }
    if (!sectorInView && sectorRunKey === 0) return;

    setSectorPhase('plane');
    const tSkid = window.setTimeout(() => setSectorPhase('carSkid'), 1800);
    const tDoor = window.setTimeout(() => setSectorPhase('doorOpen'), 3900);
    const tWalk = window.setTimeout(() => setSectorPhase('walking'), 5000);
    const tDraw = window.setTimeout(() => setSectorPhase('drawing'), 6300);
    const tShoot = window.setTimeout(() => setSectorPhase('shooting'), 7000);
    const tBlast = window.setTimeout(() => setSectorPhase('blasting'), 8400);
    const tReveal = window.setTimeout(() => setSectorPhase('revealed'), 9100);

    return () => {
      window.clearTimeout(tSkid);
      window.clearTimeout(tDoor);
      window.clearTimeout(tWalk);
      window.clearTimeout(tDraw);
      window.clearTimeout(tShoot);
      window.clearTimeout(tBlast);
      window.clearTimeout(tReveal);
    };
  }, [sectorInView, sectorRunKey, reducedMotion]);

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

  const filteredIndustries =
    activeFilter === 'All Industries'
      ? INDUSTRIES
      : INDUSTRIES.filter((item) => item.group === activeFilter);

  const row1Tags = [
    'Healthcare & Life Sciences',
    'Neuroscience & BCI',
    'E-Commerce & Retail',
    'Hyperlocal Platforms',
    'Digital Booking',
    'Healthcare & Life Sciences',
    'Neuroscience & BCI',
  ];

  const row2Tags = [
    'Enterprise Automation',
    'FinTech Systems',
    'Education Platforms',
    'Logistics & Mobility',
    'AI-First Products',
    'Enterprise Automation',
    'FinTech Systems',
  ];

  return (
    <main className="bg-white text-[#0B0B0D] overflow-hidden">
      {/* 1. Hero Banner (Matching Uploaded Reference + Home Palette) */}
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

        {/* Animated Vertical & Horizontal Grid Pulses */}
        {!reducedMotion && (
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <motion.div
              animate={{ y: ['-10%', '110%'] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
              className="absolute left-[18%] top-0 w-px h-16 bg-gradient-to-b from-transparent via-[#9C2FF1] to-transparent"
            />
            <motion.div
              animate={{ y: ['110%', '-10%'] }}
              transition={{ duration: 7.5, repeat: Infinity, ease: 'linear' }}
              className="absolute right-[22%] top-0 w-px h-20 bg-gradient-to-b from-transparent via-[#9C2FF1]/70 to-transparent"
            />
            <motion.div
              animate={{ x: ['-10%', '110%'] }}
              transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
              className="absolute top-[34%] left-0 h-px w-24 bg-gradient-to-r from-transparent via-[#9C2FF1]/60 to-transparent"
            />
          </div>
        )}

        <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center rounded-full bg-[#F3E6FC] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#352673]"
          >
            Industries We Explore &amp; Serve
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="mt-6 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.1]"
          >
            <span className="block text-[#0B0B0D]">
              Technology &amp; Software for
            </span>
            <span className="block text-[#9A9BA1] font-semibold mt-1">
              Industries Shaping Tomorrow
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.16 }}
            className="mt-5 text-base sm:text-lg text-[#6B6870] max-w-2xl mx-auto leading-relaxed"
          >
            From healthcare and neurotechnology to commerce, logistics, and intelligent automation — INMY builds thoughtful software and explores emerging technologies for real-world challenges.
          </motion.p>

          {/* 4-Column Honest Capability Summary Row */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.24 }}
            className="mt-12 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E9E9EC] max-w-3xl mx-auto"
          >
            {[
              { top: '10+', sub: 'Industry Domains' },
              { top: 'Mobile & Web', sub: 'Cross-Platform Apps' },
              { top: 'AI & ML', sub: 'Intelligent Workflows' },
              { top: 'R&D Focus', sub: 'Neuro & Emerging Tech' },
            ].map((stat) => (
              <div key={stat.sub} className="px-4 py-3 text-center">
                <div className="font-display text-xl sm:text-2xl font-extrabold text-[#0B0B0D]">
                  {stat.top}
                </div>
                <div className="text-xs text-[#6B6870] mt-1">{stat.sub}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 2. Scroll-Linked Horizontal Parallax Tracks */}
      <section
        ref={horizontalRef}
        aria-label="Industry Focus Tracks"
        className="py-10 bg-white border-b border-[#E9E9EC] overflow-hidden space-y-3"
      >
        <motion.div
          style={reducedMotion ? undefined : { x: row1X }}
          className="flex items-center gap-3 w-max"
        >
          {row1Tags.map((tag, i) => (
            <span
              key={`r1-${i}`}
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
              key={`r2-${i}`}
              className="rounded-full border border-[#E9E9EC] bg-[#F5EEFF]/60 px-5 py-2 text-xs sm:text-sm font-medium text-[#352673] whitespace-nowrap hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40 transition-colors"
            >
              {tag}
            </span>
          ))}
        </motion.div>
      </section>

      {/* 3. Filterable Industry Grid with Airplane Drop + Blaster Burst */}
      <section ref={sectorSectionRef} className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC] overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="flex items-end gap-5">
              {/* Cool Sunglasses Hero Standing on the Side After Blast */}
              {sectorPhase === 'revealed' && !reducedMotion && (
                <motion.div
                  initial={{ opacity: 0, y: 100, x: -30, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  className="hidden sm:block shrink-0"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 110 120" className="w-20 h-auto" fill="none">
                    {/* Head */}
                    <circle cx="42" cy="26" r="13" fill="#F4F4F6" stroke="#D6D6DA" strokeWidth="2" />
                    <path d="M29 22 C31 12, 53 12, 55 22 C49 16, 35 16, 29 22 Z" fill="#0B0B0D" />
                    {/* Cool Sunglasses */}
                    <rect x="33" y="23" width="9" height="5" rx="1.5" fill="#0B0B0D" />
                    <rect x="44" y="23" width="9" height="5" rx="1.5" fill="#0B0B0D" />
                    <line x1="42" y1="25" x2="44" y2="25" stroke="#9C2FF1" strokeWidth="1.5" />
                    {/* Torso */}
                    <path d="M29 41 C29 34, 55 34, 57 44 L55 82 L27 82 Z" fill="#0B0B0D" />
                    {/* Casual Legs */}
                    <path d="M35 82 L31 114 M49 82 L55 114" stroke="#6B6870" strokeWidth="8" strokeLinecap="round" />
                    {/* Arm resting blaster casually */}
                    <path d="M54 48 L72 64" stroke="#0B0B0D" strokeWidth="8" strokeLinecap="round" />
                    <rect x="68" y="60" width="28" height="10" rx="3.5" transform="rotate(20 68 60)" fill="#0B0B0D" />
                    <circle cx="94" cy="74" r="3.5" fill="#9C2FF1" />
                  </svg>
                </motion.div>
              )}

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">
                  Domain Coverage
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight">
                  Industries &amp; Technology Sectors
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!reducedMotion && sectorPhase === 'revealed' && (
                <button
                  type="button"
                  onClick={() => setSectorRunKey((k) => k + 1)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40 px-3 py-2 text-xs font-semibold text-[#0B0B0D] transition-colors mr-1"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#9C2FF1]" />
                  <span>Replay Scene</span>
                </button>
              )}
              {FILTERS.map((filter) => {
                const isSelected = activeFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={`relative rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors ${
                      isSelected
                        ? 'text-[#9C2FF1]'
                        : 'text-[#6B6870] hover:text-[#0B0B0D] hover:bg-[#F5EEFF]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="industry-filter-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className="absolute inset-0 rounded-xl bg-[#F5EEFF] border border-[#9C2FF1]/40"
                      />
                    )}
                    <span className="relative z-10">{filter}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {sectorPhase !== 'revealed' ? (
              <motion.div
                key={`sector-stage-${sectorRunKey}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                className="relative h-72 sm:h-80 w-full flex items-center justify-center overflow-hidden"
              >
                {/* Ground Line */}
                <div
                  className="absolute bottom-8 left-4 right-4 h-px bg-[#E9E9EC]"
                  aria-hidden="true"
                />

                {/* 1. Airplane flying across & dropping crate */}
                {sectorPhase === 'plane' && (
                  <motion.div
                    initial={{ x: '-45vw', y: -75 }}
                    animate={{ x: '48vw', y: -85 }}
                    transition={{ duration: 1.75, ease: 'easeInOut' }}
                    className="absolute z-20 pointer-events-none"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 180 68" className="w-40 sm:w-44 h-auto" fill="none">
                      <path
                        d="M22 36 L132 36 C152 36, 168 28, 170 22 C164 18, 146 18, 128 20 L34 20 L14 6 L4 6 L16 24 L6 32 Z"
                        fill="#FFFFFF"
                        stroke="#0B0B0D"
                        strokeWidth="2"
                        strokeLinejoin="round"
                      />
                      <path d="M74 22 L98 8 L112 8 L96 22 Z" fill="#F3E6FC" stroke="#9C2FF1" strokeWidth="1.5" />
                      <circle cx="144" cy="25" r="3" fill="#9C2FF1" />
                    </svg>
                  </motion.div>
                )}

                {/* 2. Dropped Crate / Box at Center */}
                {(sectorPhase === 'plane' ||
                  sectorPhase === 'carSkid' ||
                  sectorPhase === 'doorOpen' ||
                  sectorPhase === 'walking' ||
                  sectorPhase === 'drawing' ||
                  sectorPhase === 'shooting') && (
                  <motion.div
                    initial={{ y: -70, opacity: 0 }}
                    animate={
                      sectorPhase === 'plane'
                        ? { y: 68, opacity: 1 }
                        : sectorPhase === 'shooting'
                          ? {
                              y: 68,
                              opacity: 1,
                              x: [0, 6, -4, 7, -3, 0],
                              rotate: [0, 3, -3, 4, -2, 0],
                            }
                          : { y: 68, opacity: 1 }
                    }
                    transition={
                      sectorPhase === 'plane'
                        ? { duration: 0.85, delay: 0.7, ease: 'easeInOut' }
                        : { duration: 1.2, ease: 'easeInOut' }
                    }
                    className="relative z-10 w-24 h-20 rounded-xl border-2 border-[#0B0B0D] bg-white shadow-lg flex flex-col items-center justify-center"
                  >
                    <span className="text-[10px] font-bold tracking-widest uppercase text-[#9C2FF1]">
                      INMY
                    </span>
                    <div className="mt-1.5 w-12 h-1 rounded-full bg-[#E9E9EC]" />
                  </motion.div>
                )}

                {/* 2B. Futuristic Tesla-Style EV Flying In Smoothly (No Spin) -> Visible Thruster Gas & Billowing Smoke */}
                {(sectorPhase === 'carSkid' ||
                  sectorPhase === 'doorOpen' ||
                  sectorPhase === 'walking' ||
                  sectorPhase === 'drawing' ||
                  sectorPhase === 'shooting') && (
                  <motion.div
                    initial={{ x: -460, y: -95, scale: 0.35, opacity: 0, rotate: -6 }}
                    animate={
                      sectorPhase === 'carSkid'
                        ? {
                            x: [-460, -310, -250],
                            y: [-95, -20, 52],
                            scale: [0.35, 0.9, 1.24],
                            opacity: [0, 1, 1],
                            rotate: [-6, 2, 0],
                          }
                        : { x: -250, y: 52, scale: 1.24, opacity: 1, rotate: 0 }
                    }
                    transition={
                      sectorPhase === 'carSkid'
                        ? { duration: 1.95, ease: [0.22, 1, 0.36, 1] }
                        : { duration: 0.4 }
                    }
                    className="absolute z-10 pointer-events-none"
                    aria-hidden="true"
                  >
                    {/* Visible Thruster Gas Flames + Thick Billowing Landing Smoke Underneath */}
                    {sectorPhase === 'carSkid' && (
                      <>
                        {/* Twin Hover Jet Gas Flames Underneath Car */}
                        <motion.div
                          animate={{ scaleY: [0.85, 1.35, 0.9], opacity: [0.95, 1, 0] }}
                          transition={{ duration: 1.85, ease: 'easeOut' }}
                          className="absolute left-9 -bottom-5 w-6 h-9 rounded-b-full bg-gradient-to-b from-[#9C2FF1] via-[#352673]/70 to-transparent blur-[1px]"
                          style={{ transformOrigin: 'top center' }}
                        />
                        <motion.div
                          animate={{ scaleY: [0.9, 1.4, 0.85], opacity: [0.95, 1, 0] }}
                          transition={{ duration: 1.85, ease: 'easeOut' }}
                          className="absolute right-9 -bottom-5 w-6 h-9 rounded-b-full bg-gradient-to-b from-[#9C2FF1] via-[#352673]/70 to-transparent blur-[1px]"
                          style={{ transformOrigin: 'top center' }}
                        />

                        {/* Ground Touchdown Shockwave */}
                        <motion.div
                          initial={{ scale: 0.2, opacity: 0 }}
                          animate={{ scale: [0.4, 2.5], opacity: [0.85, 0] }}
                          transition={{ duration: 1.0, delay: 1.05, ease: 'easeOut' }}
                          className="absolute left-6 -bottom-2 w-36 h-6 rounded-full border-2 border-[#9C2FF1]"
                        />

                        {/* Clear High-Contrast Billowing Smoke Clouds */}
                        {[
                          { startX: 40, endX: -55, endY: -8, size: 'w-12 h-8', color: 'bg-[#6B6870]/45' },
                          { startX: 70, endX: -25, endY: -18, size: 'w-14 h-9', color: 'bg-[#9A9BA1]/55' },
                          { startX: 95, endX: 95, endY: -22, size: 'w-16 h-10', color: 'bg-[#6B6870]/40' },
                          { startX: 120, endX: 175, endY: -14, size: 'w-14 h-9', color: 'bg-[#9A9BA1]/55' },
                          { startX: 140, endX: 210, endY: -6, size: 'w-12 h-8', color: 'bg-[#6B6870]/45' },
                          { startX: 85, endX: 35, endY: -12, size: 'w-12 h-8', color: 'bg-[#9C2FF1]/25' },
                        ].map((smoke, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ x: smoke.startX, y: 54, scale: 0.35, opacity: 0 }}
                            animate={{
                              x: smoke.endX,
                              y: 44 + smoke.endY,
                              scale: [0.5, 1.5, 1.9],
                              opacity: [0, 0.85, 0],
                            }}
                            transition={{ duration: 1.15, delay: 0.9 + idx * 0.08, ease: 'easeOut' }}
                            className={`absolute left-0 rounded-full blur-[2px] ${smoke.size} ${smoke.color}`}
                          />
                        ))}
                      </>
                    )}

                    <svg viewBox="0 0 190 80" className="w-48 sm:w-56 h-auto" fill="none">
                      {sectorPhase === 'carSkid' && (
                        <ellipse cx="95" cy="64" rx="58" ry="6" fill="#9C2FF1" fillOpacity="0.22" />
                      )}

                      {/* Sleek Tesla-Style EV Silhouette */}
                      <path
                        d="M12 50 L20 34 L62 15 L126 15 L164 33 L178 40 L176 54 L12 54 Z"
                        fill="#FFFFFF"
                        stroke="#0B0B0D"
                        strokeWidth="2.2"
                        strokeLinejoin="round"
                      />
                      {/* Panoramic Glass Roof & Cabin */}
                      <path
                        d="M64 18 L124 18 L154 33 L46 33 Z"
                        fill="#0B0B0D"
                        fillOpacity="0.88"
                      />
                      {/* Futuristic Full-Width LED Lightbar */}
                      <line x1="156" y1="36" x2="177" y2="41" stroke="#9C2FF1" strokeWidth="3" strokeLinecap="round" />
                      <line x1="14" y1="43" x2="26" y2="43" stroke="#9C2FF1" strokeWidth="2.5" strokeLinecap="round" />

                      {/* Falcon-Wing / Gull-Wing Door Lifting Upward */}
                      {(sectorPhase === 'doorOpen' ||
                        sectorPhase === 'walking' ||
                        sectorPhase === 'drawing' ||
                        sectorPhase === 'shooting') && (
                        <motion.g
                          initial={{ rotate: 0, y: 0 }}
                          animate={{ rotate: -48, y: -12 }}
                          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                          style={{ transformOrigin: '96px 18px' }}
                        >
                          <path
                            d="M64 18 L108 18 L104 46 L58 46 Z"
                            fill="#F5EEFF"
                            stroke="#0B0B0D"
                            strokeWidth="2"
                          />
                        </motion.g>
                      )}

                      {/* Aero EV Wheels */}
                      <g transform="translate(46, 56)">
                        <motion.g
                          animate={sectorPhase === 'carSkid' ? { rotate: [0, 540] } : undefined}
                          transition={{ duration: 0.9, ease: 'easeOut' }}
                        >
                          <circle cx="0" cy="0" r="14" fill="#0B0B0D" />
                          <circle cx="0" cy="0" r="7" fill="#F4F4F6" />
                          <circle cx="0" cy="0" r="2.5" fill="#9C2FF1" />
                        </motion.g>
                      </g>
                      <g transform="translate(144, 56)">
                        <motion.g
                          animate={sectorPhase === 'carSkid' ? { rotate: [0, 540] } : undefined}
                          transition={{ duration: 0.9, ease: 'easeOut' }}
                        >
                          <circle cx="0" cy="0" r="14" fill="#0B0B0D" />
                          <circle cx="0" cy="0" r="7" fill="#F4F4F6" />
                          <circle cx="0" cy="0" r="2.5" fill="#9C2FF1" />
                        </motion.g>
                      </g>
                    </svg>
                  </motion.div>
                )}

                {/* 3. Hero Guy: Steps Out of Car -> Walks Forward -> Draws Blaster -> Fires with Recoil */}
                {(sectorPhase === 'doorOpen' ||
                  sectorPhase === 'walking' ||
                  sectorPhase === 'drawing' ||
                  sectorPhase === 'shooting') && (
                  <motion.div
                    initial={{ x: -235, y: 46, opacity: 0, scale: 0.85 }}
                    animate={
                      sectorPhase === 'doorOpen'
                        ? { x: -220, y: 46, opacity: 1, scale: 1 }
                        : sectorPhase === 'shooting'
                          ? { x: [-148, -154, -148, -154, -148], y: 46, opacity: 1, scale: 1 }
                          : { x: -148, y: 46, opacity: 1, scale: 1 }
                    }
                    transition={
                      sectorPhase === 'doorOpen'
                        ? { duration: 0.95, ease: [0.22, 1, 0.36, 1] }
                        : sectorPhase === 'walking'
                          ? { duration: 1.2, ease: 'easeInOut' }
                          : sectorPhase === 'shooting'
                            ? { duration: 1.15, ease: 'easeInOut' }
                            : { duration: 0.6, ease: 'easeOut' }
                    }
                    className="absolute z-20 flex items-center pointer-events-none"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 130 120" className="w-28 h-auto" fill="none">
                      {/* Head + Cool Shades */}
                      <circle cx="36" cy="28" r="13" fill="#F4F4F6" stroke="#D6D6DA" strokeWidth="2" />
                      <path d="M23 24 C25 14, 47 14, 49 24 C43 18, 29 18, 23 24 Z" fill="#0B0B0D" />
                      <rect x="33" y="25" width="9" height="4.5" rx="1.5" fill="#0B0B0D" />
                      <rect x="43" y="25" width="8" height="4.5" rx="1.5" fill="#0B0B0D" />

                      {/* Torso */}
                      <path d="M24 42 C24 35, 48 35, 50 45 L48 82 L22 82 Z" fill="#0B0B0D" />

                      {/* Striding Legs while walking */}
                      <motion.path
                        d="M28 82 L20 112"
                        stroke="#6B6870"
                        strokeWidth="8"
                        strokeLinecap="round"
                        animate={
                          sectorPhase === 'walking'
                            ? { d: ['M28 82 L16 112', 'M28 82 L34 112', 'M28 82 L16 112'] }
                            : { d: 'M28 82 L20 112' }
                        }
                        transition={{ duration: 0.32, repeat: sectorPhase === 'walking' ? Infinity : 0 }}
                      />
                      <motion.path
                        d="M44 82 L52 112"
                        stroke="#0B0B0D"
                        strokeWidth="8"
                        strokeLinecap="round"
                        animate={
                          sectorPhase === 'walking'
                            ? { d: ['M44 82 L56 112', 'M44 82 L36 112', 'M44 82 L56 112'] }
                            : { d: 'M44 82 L52 112' }
                        }
                        transition={{ duration: 0.32, repeat: sectorPhase === 'walking' ? Infinity : 0 }}
                      />

                      {/* Blaster Holstered Behind Back during doorOpen/walk, then Drawn Forward! */}
                      {sectorPhase === 'doorOpen' || sectorPhase === 'walking' ? (
                        <rect
                          x="10"
                          y="42"
                          width="10"
                          height="28"
                          rx="3"
                          transform="rotate(-22 10 42)"
                          fill="#0B0B0D"
                        />
                      ) : (
                        <motion.g
                          initial={{ rotate: -110 }}
                          animate={
                            sectorPhase === 'shooting'
                              ? { rotate: [0, -6, 0, -6, 0] }
                              : { rotate: 0 }
                          }
                          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                          style={{ transformOrigin: '46px 52px' }}
                        >
                          <path d="M46 52 L74 52" stroke="#0B0B0D" strokeWidth="8" strokeLinecap="round" />
                          <rect x="70" y="42" width="34" height="12" rx="4" fill="#0B0B0D" />
                          <rect x="74" y="54" width="8" height="12" rx="2" fill="#6B6870" />
                          <circle cx="104" cy="48" r="4" fill="#9C2FF1" />
                        </motion.g>
                      )}
                    </svg>

                    {/* Muzzle Flash + Rapid Energy Bolts */}
                    {sectorPhase === 'shooting' &&
                      [0, 1, 2].map((b) => (
                        <React.Fragment key={b}>
                          <motion.div
                            initial={{ scale: 0.4, opacity: 0 }}
                            animate={{ scale: [0.5, 1.5, 0], opacity: [0, 1, 0] }}
                            transition={{ duration: 0.25, delay: b * 0.38 }}
                            className="absolute left-24 -top-1 w-4 h-4 rounded-full bg-[#9C2FF1]"
                          />
                          <motion.div
                            initial={{ x: -10, y: -4, opacity: 0, scaleX: 0.6 }}
                            animate={{ x: 120, y: -4, opacity: [0, 1, 1, 0], scaleX: 1.3 }}
                            transition={{
                              duration: 0.36,
                              delay: b * 0.38,
                              ease: 'linear',
                            }}
                            className="absolute left-24 w-8 h-1.5 rounded-full bg-[#9C2FF1] shadow-[0_0_8px_#9C2FF1]"
                          />
                        </React.Fragment>
                      ))}
                  </motion.div>
                )}

                {/* 4. Box Blast / Burst */}
                {sectorPhase === 'blasting' && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <motion.div
                      initial={{ scale: 0.2, opacity: 0.95 }}
                      animate={{ scale: 3.4, opacity: 0 }}
                      transition={{ duration: 0.42, ease: 'easeOut' }}
                      className="w-28 h-28 rounded-full border-4 border-[#9C2FF1]"
                    />
                    <motion.div
                      initial={{ scale: 0.3, opacity: 0.8 }}
                      animate={{ scale: 2.5, opacity: 0 }}
                      transition={{ duration: 0.38, ease: 'easeOut' }}
                      className="absolute w-28 h-28 rounded-full bg-[#F3E6FC]"
                    />
                    {[
                      { x: -130, y: -65, r: -45 },
                      { x: 130, y: -60, r: 45 },
                      { x: -155, y: 15, r: -80 },
                      { x: 155, y: 20, r: 80 },
                      { x: -85, y: 75, r: -30 },
                      { x: 90, y: 70, r: 35 },
                    ].map((s, i) => (
                      <motion.div
                        key={i}
                        initial={{ x: 0, y: 40, scale: 1, opacity: 1, rotate: 0 }}
                        animate={{
                          x: s.x,
                          y: s.y,
                          scale: 0.3,
                          opacity: 0,
                          rotate: s.r,
                        }}
                        transition={{ duration: 0.4, ease: 'easeOut' }}
                        className={`absolute w-4 h-4 rounded-sm ${
                          i % 2 === 0 ? 'bg-[#9C2FF1]' : 'bg-[#0B0B0D]'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key={`sector-grid-${sectorRunKey}`}
                layout
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {filteredIndustries.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <motion.article
                      key={item.id}
                      layout
                      initial={
                        reducedMotion
                          ? undefined
                          : { opacity: 0, scale: 0.65, y: 24 }
                      }
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      whileHover={reducedMotion ? undefined : { y: -5 }}
                      transition={{
                        type: 'spring',
                        stiffness: 260,
                        damping: 22,
                        delay: idx * 0.04,
                      }}
                      onClick={() => setSelectedIndustry(item)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedIndustry(item);
                        }
                      }}
                      className="group rounded-2xl border border-[#E9E9EC] bg-white p-6 flex flex-col justify-between cursor-pointer transition-colors duration-200 hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/45 hover:shadow-[0_10px_28px_rgba(11,11,13,0.06)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9C2FF1]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3 mb-5">
                          <div className="w-11 h-11 rounded-xl bg-[#F3E6FC] text-[#9C2FF1] flex items-center justify-center">
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="rounded-full bg-[#F7F7F9] border border-[#E9E9EC] px-2.5 py-1 text-[11px] font-medium text-[#6B6870]">
                            {item.group}
                          </span>
                        </div>

                        <h3 className="font-display text-xl font-bold text-[#0B0B0D] group-hover:text-[#9C2FF1] transition-colors">
                          {item.title}
                        </h3>

                        <p className="mt-2.5 text-sm text-[#6B6870] leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-[#E9E9EC] flex items-center justify-between text-xs font-semibold text-[#0B0B0D]">
                        <span>Explore Solutions</span>
                        <ArrowRight className="w-4 h-4 text-[#9C2FF1] transition-transform duration-200 group-hover:translate-x-1" />
                      </div>
                    </motion.article>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* 4. Vertical Scroll-Driven Industry Delivery Pipeline */}
      <section className="py-20 sm:py-24 bg-[#F7F7F9] border-b border-[#E9E9EC]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">
                Vertical Workflow
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight">
                How We Adapt Technology to Each Industry
              </h2>
              <p className="text-base text-[#6B6870] leading-relaxed">
                Every sector has distinct operational constraints. We align our research, design, and engineering around your domain&apos;s real workflows.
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
                  step: '01 · Domain Discovery',
                  title: 'Understand Operational Realities',
                  body: 'We study how teams, customers, and partners actually interact within your industry before writing a line of code.',
                },
                {
                  step: '02 · Architecture & UX',
                  title: 'Design Intuitive Interfaces',
                  body: 'Clear user flows and modular system blueprints tailored to reduce friction and manual overhead.',
                },
                {
                  step: '03 · Intelligent Engineering',
                  title: 'Build Mobile, Web & AI Systems',
                  body: 'Clean, maintainable engineering combining responsive apps, scalable APIs, and applied AI automation.',
                },
                {
                  step: '04 · Continuous Evolution',
                  title: 'Iterate as Needs Grow',
                  body: 'Structured testing, deployment readiness, and ongoing refinement as your requirements expand.',
                },
              ].map((block, idx) => (
                <motion.div
                  key={block.step}
                  initial={{ opacity: 0, x: 16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className="relative rounded-2xl border border-[#E9E9EC] bg-white p-6 -ml-2 transition-colors duration-200 hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40"
                >
                  <span className="absolute -left-[33px] top-7 w-4 h-4 rounded border-2 border-[#9C2FF1] bg-white flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9C2FF1]" />
                  </span>
                  <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#9C2FF1]">
                    {block.step}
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

      {/* 5. Bottom CTA Banner */}
      <section className="py-20 sm:py-24 bg-white">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <Activity className="w-7 h-7 text-[#9C2FF1] mx-auto mb-4" />
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#0B0B0D] tracking-tight">
            Building for Your Industry?
          </h2>
          <p className="mt-4 text-base text-[#6B6870] max-w-xl mx-auto">
            Let&apos;s discuss your operational challenges, product idea, or research collaboration.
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

      {/* Interactive Industry Detail Modal */}
      <AnimatePresence>
        {selectedIndustry && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIndustry(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0D]/55 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-2xl border border-[#E9E9EC] bg-white p-6 sm:p-8 shadow-xl"
            >
              <button
                type="button"
                onClick={() => setSelectedIndustry(null)}
                className="absolute top-5 right-5 w-9 h-9 rounded-lg border border-[#E9E9EC] bg-white flex items-center justify-center text-[#6B6870] hover:text-[#0B0B0D] hover:bg-[#F5EEFF]"
                aria-label="Close industry details"
              >
                <X className="w-4 h-4" />
              </button>

              <span className="inline-flex items-center rounded-full bg-[#F3E6FC] px-3 py-1 text-xs font-semibold text-[#352673]">
                {selectedIndustry.group}
              </span>

              <h3 className="mt-3 font-display text-2xl font-bold text-[#0B0B0D]">
                {selectedIndustry.title}
              </h3>

              <p className="mt-3 text-sm sm:text-base text-[#6B6870] leading-relaxed">
                {selectedIndustry.description}
              </p>

              <div className="mt-5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#0B0B0D] mb-2.5">
                  Focus Capabilities
                </h4>
                <ul className="space-y-2">
                  {selectedIndustry.capabilities.map((cap) => (
                    <li
                      key={cap}
                      className="flex items-center gap-2 text-sm text-[#6B6870]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#9C2FF1] shrink-0" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 pt-5 border-t border-[#E9E9EC] flex items-center justify-between gap-3">
                <a
                  href={COMPANY_INFO.contact.emailHref}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-sm font-medium px-5 py-2.5 transition-colors"
                >
                  <span>Discuss This Sector</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedIndustry(null)}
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
