import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Brain,
  Cpu,
  FlaskConical,
  Layers,
  Mail,
  MessageSquare,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/company';
import { Innovation } from '../sections/Innovation';
import { useReducedMotion } from '../hooks/useReducedMotion';

const WORKFLOW_NODES = [
  {
    step: '01',
    title: 'Signal & Data Input',
    subtitle: 'Multimodal Streams, Queries & EEG Concepts',
    detail: 'Structured ingestion of user prompts, sensor streams, or exploratory neural datasets.',
    icon: Activity,
  },
  {
    step: '02',
    title: 'AI & Neural Processing',
    subtitle: 'Reasoning, Filtering & Pattern Extraction',
    detail: 'Applying machine learning, signal decomposition, and spatial feature extraction.',
    icon: Brain,
  },
  {
    step: '03',
    title: 'Prototype Validation',
    subtitle: 'Interactive Simulation & Feasibility',
    detail: 'Testing accuracy, latency, and human-computer ergonomics in controlled iterations.',
    icon: FlaskConical,
  },
  {
    step: '04',
    title: 'Intelligent Deployment',
    subtitle: 'Scalable Apps, Platforms & Automation',
    detail: 'Packaging validated capabilities into reliable mobile, web, and enterprise software.',
    icon: Layers,
  },
];

export const InnovationPage: React.FC = () => {
  const [activeNode, setActiveNode] = useState(0);
  const reducedMotion = useReducedMotion();

  const horizontalRef = useRef<HTMLElement>(null);
  const verticalRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: hProgress } = useScroll({
    target: horizontalRef,
    offset: ['start end', 'end start'],
  });
  const row1X = useTransform(hProgress, [0, 1], [50, -170]);
  const row2X = useTransform(hProgress, [0, 1], [-170, 50]);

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
      setActiveNode((prev) => (prev + 1) % WORKFLOW_NODES.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const row1Tags = [
    'Artificial Intelligence',
    'Neuroscience & EEG',
    'Brain-Computer Interface',
    'Computer Vision',
    'Intelligent Automation',
    'Spatial Computing',
    'Artificial Intelligence',
  ];

  const row2Tags = [
    'Generative Assistants',
    'Cognitive Technology',
    'Neural Data Analysis',
    'Workflow Orchestration',
    'Human-Machine Interaction',
    'Experimental R&D',
    'Generative Assistants',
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
              className="absolute left-[16%] top-0 w-px h-20 bg-gradient-to-b from-transparent via-[#9C2FF1] to-transparent"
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
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 rounded-full bg-[#F3E6FC] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#352673]"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#9C2FF1]" />
            <span>INMY Innovation Lab</span>
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="mt-6 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.1]"
          >
            <span className="block text-[#0B0B0D]">
              Exploring Emerging Technologies
            </span>
            <span className="block text-[#9C2FF1] mt-1">
              Into What&apos;s Next
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.16 }}
            className="mt-5 text-base sm:text-lg text-[#6B6870] max-w-2xl mx-auto leading-relaxed"
          >
            Curiosity drives our research across artificial intelligence, neuroscience, brain-computer interfaces, computer vision, and intelligent automation.
          </motion.p>
        </div>
      </section>

      {/* 2. Horizontal Scroll Parallax Tracks */}
      <section
        ref={horizontalRef}
        aria-label="Innovation Focus Tracks"
        className="py-10 bg-white border-b border-[#E9E9EC] overflow-hidden space-y-3"
      >
        <motion.div
          style={reducedMotion ? undefined : { x: row1X }}
          className="flex items-center gap-3 w-max"
        >
          {row1Tags.map((tag, i) => (
            <span
              key={`inno-r1-${i}`}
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
              key={`inno-r2-${i}`}
              className="rounded-full border border-[#E9E9EC] bg-[#F5EEFF]/65 px-5 py-2 text-xs sm:text-sm font-medium text-[#352673] whitespace-nowrap hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40 transition-colors"
            >
              {tag}
            </span>
          ))}
        </motion.div>
      </section>

      {/* 3. Animated Workflow Pipeline Section */}
      <section className="py-20 sm:py-24 bg-[#F7F7F9] border-b border-[#E9E9EC]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">
                Animated Workflow
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight">
                From Signal &amp; Hypothesis to Intelligent Systems
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E9E9EC] bg-white px-4 py-2 text-xs font-medium text-[#6B6870]">
              <Workflow className="w-4 h-4 text-[#9C2FF1]" />
              <span>Interactive 4-Stage R&amp;D Pipeline</span>
            </div>
          </div>

          {/* Connected Workflow Nodes with Animated Data Flow Line */}
          <div className="relative">
            {/* Animated Connector Line (Desktop) */}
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
              {WORKFLOW_NODES.map((node, idx) => {
                const Icon = node.icon;
                const isActive = activeNode === idx;

                return (
                  <motion.button
                    key={node.step}
                    type="button"
                    onClick={() => setActiveNode(idx)}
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

                    {/* Step Progress Bar */}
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

      {/* 4. Interactive Innovation Lab Console (Dark Focal Section) */}
      <Innovation />

      {/* 5. Vertical Scroll-Driven R&D Roadmap */}
      <section className="py-20 sm:py-24 bg-[#F7F7F9] border-b border-[#E9E9EC]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">
                Vertical R&amp;D Flow
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight">
                How We Approach Exploratory Research
              </h2>
              <p className="text-base text-[#6B6870] leading-relaxed">
                We separate open-ended scientific curiosity from production software delivery—ensuring every experimental concept is rigorously validated before becoming a product.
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
                  phase: 'Phase 01 · Hypothesis',
                  title: 'Questioning Existing Boundaries',
                  body: 'Exploring how emerging paradigms in AI, EEG signal analysis, and spatial computing can solve meaningful human problems.',
                },
                {
                  phase: 'Phase 02 · Technical Study',
                  title: 'Signal & Architecture Feasibility',
                  body: 'Evaluating algorithms, latency constraints, and data requirements through focused technical spikes.',
                },
                {
                  phase: 'Phase 03 · Simulation & Lab',
                  title: 'Interactive Prototype Verification',
                  body: 'Building working proof-of-concept interfaces and visualizers to test usability and system behavior.',
                },
                {
                  phase: 'Phase 04 · Engineering Transition',
                  title: 'Production-Ready Software',
                  body: 'Only validated, reliable capabilities transition into client-ready mobile, web, and enterprise solutions.',
                },
              ].map((block, idx) => (
                <motion.div
                  key={block.phase}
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
                    {block.phase}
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
      <section className="py-20 sm:py-24 bg-white">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <Cpu className="w-7 h-7 text-[#9C2FF1] mx-auto mb-4" />
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#0B0B0D] tracking-tight">
            Interested in R&amp;D Collaboration?
          </h2>
          <p className="mt-4 text-base text-[#6B6870] max-w-xl mx-auto">
            Reach out to discuss applied AI, experimental prototypes, or research opportunities with INMY.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href={COMPANY_INFO.contact.emailHref}
              className="inline-flex items-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-sm font-semibold px-6 py-3 transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>Email Us</span>
              <ArrowRight className="w-4 h-4" />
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
