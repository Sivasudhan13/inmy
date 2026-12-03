import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  Briefcase,
  Check,
  Code2,
  Gift,
  GraduationCap,
  Mail,
  MessageSquare,
  Rocket,
  Sparkles,
  Users,
  Workflow,
} from 'lucide-react';
import { CAREER_ROLES } from '../data/careers';
import { COMPANY_INFO } from '../data/company';
import { buildCareerMailto } from '../utils/mailto';
import { useReducedMotion } from '../hooks/useReducedMotion';

const DEPT_FILTERS = [
  'All Roles',
  'Internships',
  'Engineering',
  'AI & Research',
  'Design',
] as const;

const HIRING_WORKFLOW = [
  {
    step: '01',
    title: 'Send Application',
    subtitle: 'Direct Email via Role Link',
    detail: 'Click Apply Now on any role to share your portfolio, GitHub, or introduction.',
    icon: Mail,
  },
  {
    step: '02',
    title: 'Work & Skill Review',
    subtitle: 'Code, Design or Research',
    detail: 'We review practical projects, problem-solving approach, and curiosity.',
    icon: Code2,
  },
  {
    step: '03',
    title: 'Direct Conversation',
    subtitle: 'With Founder & Team',
    detail: 'An open discussion about your interests, goals, and how we can build together.',
    icon: Users,
  },
  {
    step: '04',
    title: 'Start Building',
    subtitle: 'Join Projects & R&D',
    detail: 'Collaborate on real-world software, mobile apps, and exploratory technology.',
    icon: Rocket,
  },
];

export const CareersPage: React.FC = () => {
  const [filter, setFilter] = useState<(typeof DEPT_FILTERS)[number]>('All Roles');
  const [boxOpen, setBoxOpen] = useState(false);
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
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
      setActiveStep((prev) => (prev + 1) % HIRING_WORKFLOW.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const filteredRoles = CAREER_ROLES.filter((role) => {
    if (filter === 'All Roles') return true;
    if (filter === 'Internships') {
      return (
        role.employmentType.toLowerCase().includes('intern') ||
        role.title.toLowerCase().includes('intern')
      );
    }
    if (filter === 'AI & Research') {
      return (
        role.department.includes('AI') ||
        role.department.includes('Research') ||
        role.department.includes('Data')
      );
    }
    if (filter === 'Design') {
      return role.department.includes('Design');
    }
    return (
      role.department.includes('Engineering') ||
      role.department.includes('Web') ||
      role.department.includes('Systems')
    );
  });

  const row1Tags = [
    'AI / Machine Learning',
    'React Native',
    'Full Stack Engineering',
    'Frontend Craft',
    'Backend Systems',
    'AI / Machine Learning',
  ];

  const row2Tags = [
    'UI/UX Design',
    'Python & Automation',
    'Neuroscience Research',
    'Curious Builders',
    'Open Collaboration',
    'UI/UX Design',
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
            <Briefcase className="w-3.5 h-3.5 text-[#9C2FF1]" />
            <span>Careers at INMY</span>
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="mt-6 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.1]"
          >
            <span className="block text-[#0B0B0D]">Grow With</span>
            <span className="block text-[#9A9BA1] font-semibold mt-1">
              INMY.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 }}
            className="mt-5 text-base sm:text-lg text-[#6B6870] max-w-2xl mx-auto leading-relaxed"
          >
            We are looking for passionate developers, designers, engineers and researchers who want to explore new technologies and build meaningful solutions.
          </motion.p>
        </div>
      </section>

      {/* 2. Horizontal Scroll Parallax Tracks */}
      <section
        ref={horizontalRef}
        aria-label="Career Disciplines"
        className="py-10 bg-white border-b border-[#E9E9EC] overflow-hidden space-y-3"
      >
        <motion.div
          style={reducedMotion ? undefined : { x: row1X }}
          className="flex items-center gap-3 w-max"
        >
          {row1Tags.map((tag, i) => (
            <span
              key={`car-r1-${i}`}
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
              key={`car-r2-${i}`}
              className="rounded-full border border-[#E9E9EC] bg-[#F5EEFF]/65 px-5 py-2 text-xs sm:text-sm font-medium text-[#352673] whitespace-nowrap hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40 transition-colors"
            >
              {tag}
            </span>
          ))}
        </motion.div>
      </section>

      {/* 3. Interactive Career Sweet Box + Internships Available */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 mb-2">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">
                  Open Positions
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3E6FC] border border-[#9C2FF1]/30 px-3 py-1 text-[11px] font-bold text-[#352673]">
                  <GraduationCap className="w-3.5 h-3.5 text-[#9C2FF1]" />
                  <span>Internships Available</span>
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight">
                Join Our Engineering &amp; Research Team
              </h2>
            </div>

            {boxOpen && (
              <div className="flex flex-wrap gap-2">
                {DEPT_FILTERS.map((f) => {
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
                          layoutId="career-filter-pill"
                          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                          className="absolute inset-0 rounded-xl bg-[#F5EEFF] border border-[#9C2FF1]/40"
                        />
                      )}
                      <span className="relative z-10">{f}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">
            {!boxOpen ? (
              /* CLOSED SWEET BOX */
              <motion.div
                key="closed-sweet-box"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: -16 }}
                transition={{ duration: 0.35 }}
                className="max-w-xl mx-auto"
              >
                <motion.button
                  type="button"
                  onClick={() => setBoxOpen(true)}
                  whileHover={reducedMotion ? undefined : { y: -6, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="group relative w-full rounded-3xl border-2 border-[#0B0B0D] bg-gradient-to-b from-[#F5EEFF] via-white to-[#F7F7F9] p-10 sm:p-12 shadow-[0_20px_50px_rgba(11,11,13,0.1)] text-center overflow-hidden"
                >
                  {/* Decorative Ribbon Band */}
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-5 bg-[#9C2FF1]"
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 bg-[#9C2FF1]/15"
                    aria-hidden="true"
                  />

                  <div className="relative z-10 flex flex-col items-center">
                    <motion.div
                      animate={reducedMotion ? undefined : { rotate: [-4, 4, -4] }}
                      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                      className="w-16 h-16 rounded-2xl bg-[#9C2FF1] text-white flex items-center justify-center shadow-lg mb-5"
                    >
                      <Gift className="w-8 h-8" />
                    </motion.div>

                    <span className="inline-flex items-center rounded-full bg-[#F3E6FC] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#352673] mb-3">
                      {CAREER_ROLES.length} Roles + Internships Inside
                    </span>

                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B0B0D]">
                      INMY Career Sweet Box
                    </h3>
                    <p className="mt-2 text-sm text-[#6B6870] max-w-sm">
                      Click to open the box, pick the roles or internship you want, and apply directly!
                    </p>

                    <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0B0B0D] group-hover:bg-[#9C2FF1] text-white text-sm font-semibold px-6 py-3 transition-colors">
                      <span>Click to Open Box</span>
                      <Sparkles className="w-4 h-4" />
                    </span>
                  </div>
                </motion.button>
              </motion.div>
            ) : (
              /* OPEN SWEET BOX WITH SELECTABLE COMPARTMENTS */
              <motion.div
                key="open-sweet-box"
                initial={{ opacity: 0, scale: 0.96, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-3xl border-2 border-[#0B0B0D] bg-[#F7F7F9] p-5 sm:p-8 shadow-lg"
              >
                {/* Open Box Top Bar: Select All + Apply Selected + Close Box */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E9E9EC]">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedRoleIds.length === filteredRoles.length) {
                          setSelectedRoleIds([]);
                        } else {
                          setSelectedRoleIds(filteredRoles.map((r) => r.id));
                        }
                      }}
                      className="rounded-xl border border-[#E9E9EC] bg-white hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40 px-4 py-2 text-xs font-semibold text-[#0B0B0D] transition-colors"
                    >
                      {selectedRoleIds.length === filteredRoles.length && filteredRoles.length > 0
                        ? 'Deselect All'
                        : 'Select All Inside Box'}
                    </button>

                    {selectedRoleIds.length > 0 && (
                      <a
                        href={buildCareerMailto(
                          CAREER_ROLES.filter((r) => selectedRoleIds.includes(r.id))
                            .map((r) => r.title)
                            .join(', ')
                        )}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#9C2FF1] hover:bg-[#8722D9] text-white px-5 py-2 text-xs font-semibold shadow-sm transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Apply Selected ({selectedRoleIds.length})</span>
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setBoxOpen(false)}
                    className="rounded-xl border border-[#E9E9EC] bg-white hover:bg-[#F5EEFF] px-4 py-2 text-xs font-medium text-[#6B6870] hover:text-[#0B0B0D] transition-colors"
                  >
                    Close Box
                  </button>
                </div>

                {/* Box Compartments Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredRoles.map((role, idx) => {
                    const isChecked = selectedRoleIds.includes(role.id);
                    return (
                      <motion.div
                        key={role.id}
                        initial={{ opacity: 0, scale: 0.9, y: 12 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: idx * 0.04 }}
                        onClick={() =>
                          setSelectedRoleIds((prev) =>
                            prev.includes(role.id)
                              ? prev.filter((id) => id !== role.id)
                              : [...prev, role.id]
                          )
                        }
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedRoleIds((prev) =>
                              prev.includes(role.id)
                                ? prev.filter((id) => id !== role.id)
                                : [...prev, role.id]
                            );
                          }
                        }}
                        className={`rounded-2xl border p-5 cursor-pointer transition-all duration-200 flex flex-col justify-between ${
                          isChecked
                            ? 'border-[#9C2FF1] bg-[#F5EEFF] shadow-sm'
                            : 'border-[#E9E9EC] bg-white hover:bg-[#F5EEFF]/70 hover:border-[#9C2FF1]/40'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3 mb-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-semibold text-[#9C2FF1]">
                                {role.department}
                              </span>
                              <span className="rounded-full bg-[#F7F7F9] border border-[#E9E9EC] px-2.5 py-0.5 text-[10px] font-medium text-[#6B6870]">
                                {role.employmentType}
                              </span>
                            </div>
                            <span
                              className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                                isChecked
                                  ? 'border-[#9C2FF1] bg-[#9C2FF1] text-white'
                                  : 'border-[#D6D6DA] bg-white'
                              }`}
                            >
                              {isChecked && <Check className="w-3.5 h-3.5" />}
                            </span>
                          </div>

                          <h3 className="font-display text-lg font-bold text-[#0B0B0D]">
                            {role.title}
                          </h3>
                          <p className="mt-2 text-xs sm:text-sm text-[#6B6870] leading-relaxed">
                            {role.description}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-[#E9E9EC] flex items-center justify-between">
                          <span className="text-[11px] font-medium text-[#6B6870]">
                            {isChecked ? 'Selected in box' : 'Click to select'}
                          </span>
                          <a
                            href={buildCareerMailto(role.title)}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-xs font-semibold px-3.5 py-1.5 transition-colors"
                          >
                            <span>Apply Now</span>
                          </a>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* 4. Animated Hiring Workflow */}
      <section className="py-20 sm:py-24 bg-[#F7F7F9] border-b border-[#E9E9EC]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">
                Hiring Process
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight">
                Simple, Transparent Application Flow
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E9E9EC] bg-white px-4 py-2 text-xs font-medium text-[#6B6870]">
              <Workflow className="w-4 h-4 text-[#9C2FF1]" />
              <span>4-Step Hiring Workflow</span>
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
              {HIRING_WORKFLOW.map((node, idx) => {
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

      {/* 5. Vertical Scroll-Driven Culture & Growth */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">
                Why INMY
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight">
                A Place for Curious Minds &amp; Builders
              </h2>
              <p className="text-base text-[#6B6870] leading-relaxed">
                Work across practical software engineering and exploratory research without rigid corporate layers.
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
                  label: '01 · Real Ownership',
                  title: 'Build End-to-End Systems',
                  body: 'Contribute directly to architecture, interface design, and production engineering across mobile, web, and AI systems.',
                },
                {
                  label: '02 · Exploration',
                  title: 'Research Emerging Domains',
                  body: 'Dive into applied machine learning, EEG signal concepts, computer vision, and automation prototypes.',
                },
                {
                  label: '03 · Mentorship',
                  title: 'Direct Collaboration',
                  body: 'Work closely with founder Sivasudhan E and peers in a focused, supportive environment.',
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
          <Sparkles className="w-7 h-7 text-[#9C2FF1] mx-auto mb-4" />
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#0B0B0D] tracking-tight">
            Don&apos;t See Your Exact Role?
          </h2>
          <p className="mt-4 text-base text-[#6B6870] max-w-xl mx-auto">
            Send us your portfolio or introduction anyway—we&apos;re always glad to meet talented builders and researchers.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href={COMPANY_INFO.contact.emailHref}
              className="inline-flex items-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-sm font-semibold px-6 py-3 transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>Email Your Profile</span>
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
