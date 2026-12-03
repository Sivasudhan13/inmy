import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  Brain,
  Cpu,
  Eye,
  RotateCcw,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { INNOVATION_INTERESTS, InnovationInterest } from '../data/innovations';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { scrollToSection } from '../utils/scroll';

const ICONS: Record<InnovationInterest['iconName'], React.FC<{ className?: string }>> = {
  sparkles: Sparkles,
  brain: Brain,
  activity: Activity,
  eye: Eye,
  workflow: Workflow,
  cpu: Cpu,
};

type ScenePhase = 'idle' | 'approaching' | 'tapping' | 'launching' | 'done';

export const Innovation: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.2 });

  const [phase, setPhase] = useState<ScenePhase>(() =>
    reducedMotion ? 'done' : 'idle'
  );
  const [releasedCount, setReleasedCount] = useState<number>(() =>
    reducedMotion ? INNOVATION_INTERESTS.length : 0
  );
  const [activeId, setActiveId] = useState<string>(INNOVATION_INTERESTS[0].id);
  const [runKey, setRunKey] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      setPhase('done');
      setReleasedCount(INNOVATION_INTERESTS.length);
      return;
    }
    if (!isInView && runKey === 0) return;

    setPhase('approaching');
    setReleasedCount(0);

    const timers: number[] = [];
    timers.push(window.setTimeout(() => setPhase('tapping'), 950));
    timers.push(window.setTimeout(() => setPhase('launching'), 1450));

    INNOVATION_INTERESTS.forEach((item, idx) => {
      timers.push(
        window.setTimeout(() => {
          setReleasedCount(idx + 1);
          setActiveId(item.id);
          if (idx === INNOVATION_INTERESTS.length - 1) {
            setPhase('done');
          }
        }, 1500 + idx * 300)
      );
    });

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [isInView, runKey, reducedMotion]);

  const handleReplay = () => {
    if (reducedMotion) return;
    setRunKey((k) => k + 1);
  };

  const jumpedCards = INNOVATION_INTERESTS.slice(0, releasedCount);
  const remainingInPhone = INNOVATION_INTERESTS.slice(releasedCount);

  return (
    <section
      ref={sectionRef}
      id="innovation"
      className="relative py-20 sm:py-28 bg-white text-[#0B0B0D] border-b border-[#E9E9EC] overflow-hidden"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 mb-4">
              <span className="h-px w-5 bg-[#D6D6DA]" aria-hidden="true" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B6870]">
                INMY Innovation Lab
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.9rem] font-extrabold tracking-tight leading-[1.12]">
              <span className="text-[#0B0B0D]">Exploring </span>
              <span className="text-[#9A9BA1] font-semibold">What&apos;s Next.</span>
            </h2>
            <p className="mt-4 text-base text-[#6B6870] leading-relaxed">
              Alongside our software engineering services, INMY actively investigates emerging technologies across AI, neuroscience, computer vision, and automation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            {!reducedMotion && (
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-2 rounded-full border border-[#E9E9EC] bg-[#F7F7F9] hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40 px-4 py-2.5 text-xs font-semibold text-[#0B0B0D] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#9C2FF1]" />
                <span>Replay Animation</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="inline-flex items-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] px-5 py-2.5 text-sm font-medium text-white transition-colors"
            >
              <span>Collaborate With Us</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

        {/* Main 2-Column Stage on Clean White Surface */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* LEFT SIDE: Drone + Guy Holding On -> Tapping Phone */}
          <div className="lg:col-span-4 flex items-center justify-center relative min-h-[380px]">
            {/* Flying Drone + Guy Holding with One Hand */}
            {!reducedMotion && (
              <motion.div
                key={`drone-guy-${runKey}`}
                initial={{ x: -240, y: -30, opacity: 0 }}
                animate={
                  phase === 'approaching'
                    ? { x: -78, y: -22, opacity: 1 }
                    : phase === 'tapping' || phase === 'launching'
                      ? { x: -72, y: [-22, -28, -22], opacity: 1 }
                      : { x: -84, y: [-24, -30, -24], opacity: 1 }
                }
                transition={
                  phase === 'approaching'
                    ? { duration: 0.9, ease: [0.22, 1, 0.36, 1] }
                    : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
                }
                className="absolute left-0 top-6 z-20 pointer-events-none"
                aria-hidden="true"
              >
                <svg
                  viewBox="0 0 180 210"
                  className="w-40 sm:w-44 h-auto"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {/* Drone Rotors */}
                  <motion.ellipse
                    cx="32"
                    cy="18"
                    rx="24"
                    ry="4"
                    fill="#9C2FF1"
                    fillOpacity="0.35"
                    animate={{ scaleX: [1, 0.25, 1] }}
                    transition={{ duration: 0.14, repeat: Infinity }}
                    style={{ transformOrigin: '32px 18px' }}
                  />
                  <motion.ellipse
                    cx="132"
                    cy="18"
                    rx="24"
                    ry="4"
                    fill="#9C2FF1"
                    fillOpacity="0.35"
                    animate={{ scaleX: [0.25, 1, 0.25] }}
                    transition={{ duration: 0.14, repeat: Infinity }}
                    style={{ transformOrigin: '132px 18px' }}
                  />

                  {/* Drone Frame */}
                  <rect x="28" y="21" width="108" height="5" rx="2.5" fill="#6B6870" />
                  <rect
                    x="56"
                    y="19"
                    width="52"
                    height="18"
                    rx="9"
                    fill="#FFFFFF"
                    stroke="#0B0B0D"
                    strokeWidth="2"
                  />
                  <circle cx="82" cy="28" r="4" fill="#9C2FF1" />

                  {/* Grab Bar under Drone */}
                  <path
                    d="M72 37 L72 52 M92 37 L92 52 M66 52 L98 52"
                    stroke="#0B0B0D"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {/* Left Arm holding the Drone Grab Bar */}
                  <path
                    d="M80 52 L74 88 L82 96"
                    stroke="#0B0B0D"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Guy's Head */}
                  <circle
                    cx="94"
                    cy="80"
                    r="14"
                    fill="#F4F4F6"
                    stroke="#D6D6DA"
                    strokeWidth="2"
                  />
                  <path
                    d="M80 76 C82 64, 106 64, 108 76 C102 70, 86 70, 80 76 Z"
                    fill="#0B0B0D"
                  />

                  {/* Guy's Torso */}
                  <path
                    d="M78 96 C78 88, 104 88, 106 98 L104 142 L76 142 Z"
                    fill="#0B0B0D"
                  />

                  {/* Hanging Legs (gentle sway) */}
                  <motion.g
                    animate={{ rotate: [-4, 5, -4] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ transformOrigin: '88px 142px' }}
                  >
                    <path
                      d="M80 142 L72 184 L64 184"
                      stroke="#6B6870"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M96 142 L92 186 L84 186"
                      stroke="#0B0B0D"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </motion.g>

                  {/* Right Arm reaching out to Tap/Swipe the Phone Screen! */}
                  <motion.path
                    d="M102 102 L128 112 L154 116"
                    stroke="#0B0B0D"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    animate={
                      phase === 'tapping'
                        ? {
                            d: [
                              'M102 102 L126 112 L150 116',
                              'M102 102 L134 108 L168 112',
                              'M102 102 L128 112 L154 116',
                            ],
                          }
                        : undefined
                    }
                    transition={{ duration: 0.45, ease: 'easeInOut' }}
                  />
                  <circle cx="156" cy="114" r="5.5" fill="#9C2FF1" />
                </svg>
              </motion.div>
            )}

            {/* Smartphone (Light Clean Frame) */}
            <div className="relative ml-12 sm:ml-16 w-[236px] sm:w-[250px] rounded-[34px] border-[3px] border-[#0B0B0D] bg-white p-3 shadow-[0_20px_50px_rgba(11,11,13,0.12)]">
              {/* Tap Ripple on Phone Edge when Guy Touches It */}
              {phase === 'tapping' && !reducedMotion && (
                <motion.span
                  initial={{ scale: 0.3, opacity: 0.9 }}
                  animate={{ scale: 2.2, opacity: 0 }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                  className="pointer-events-none absolute left-3 top-24 z-30 w-10 h-10 rounded-full border-2 border-[#9C2FF1]"
                />
              )}

              {/* Notch */}
              <div className="w-16 h-3 rounded-full bg-[#0B0B0D] mx-auto mb-2.5" />

              {/* Phone Screen */}
              <div className="relative h-[300px] rounded-2xl bg-[#F7F7F9] border border-[#E9E9EC] p-3.5 flex flex-col justify-between overflow-hidden">
                <div className="flex items-center justify-between text-[10px] font-mono text-[#6B6870]">
                  <span>INMY LAB</span>
                  <span className="text-[#9C2FF1] font-semibold">
                    {releasedCount} / {INNOVATION_INTERESTS.length}
                  </span>
                </div>

                {/* Inner Stack */}
                <div className="relative flex-1 my-3 flex items-center justify-center">
                  <AnimatePresence>
                    {remainingInPhone.length > 0 ? (
                      remainingInPhone
                        .slice(0, 3)
                        .reverse()
                        .map((card, sIdx, arr) => {
                          const depth = arr.length - 1 - sIdx;
                          const Icon = ICONS[card.iconName];
                          return (
                            <motion.div
                              key={card.id}
                              initial={{ scale: 0.9, opacity: 0 }}
                              animate={{
                                scale: 1 - depth * 0.06,
                                y: depth * 8,
                                opacity: 1 - depth * 0.25,
                              }}
                              exit={{
                                x: 130,
                                y: -40,
                                scale: 0.55,
                                rotate: 12,
                                opacity: 0,
                                transition: { duration: 0.25, ease: 'easeOut' },
                              }}
                              className="absolute inset-x-0 rounded-xl border border-[#E9E9EC] bg-white p-3.5 shadow-sm"
                            >
                              <div className="w-8 h-8 rounded-lg bg-[#F3E6FC] text-[#9C2FF1] flex items-center justify-center mb-2">
                                <Icon className="w-4 h-4" />
                              </div>
                              <div className="text-xs font-bold text-[#0B0B0D]">
                                {card.title}
                              </div>
                              <div className="text-[10px] text-[#6B6870] mt-0.5">
                                {phase === 'approaching'
                                  ? 'Waiting...'
                                  : phase === 'tapping'
                                    ? 'Activated!'
                                    : 'Launching...'}
                              </div>
                            </motion.div>
                          );
                        })
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center space-y-2"
                      >
                        <div className="w-10 h-10 rounded-full bg-[#F3E6FC] text-[#9C2FF1] flex items-center justify-center mx-auto">
                          <Sparkles className="w-5 h-5" />
                        </div>
                        <p className="text-xs font-bold text-[#0B0B0D]">
                          All 6 Domains Ready
                        </p>
                        <p className="text-[11px] text-[#6B6870]">
                          Explore any card on the right
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Progress Bar */}
                <div className="h-1.5 w-full rounded-full bg-[#E9E9EC] overflow-hidden">
                  <motion.div
                    animate={{
                      width: `${(releasedCount / INNOVATION_INTERESTS.length) * 100}%`,
                    }}
                    transition={{ duration: 0.25 }}
                    className="h-full rounded-full bg-[#9C2FF1]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: Cards Smoothly Emerging & Landing into White/Lavender Grid */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {jumpedCards.map((item) => {
                const Icon = ICONS[item.iconName];
                const isSelected = item.id === activeId;

                return (
                  <motion.button
                    key={`${runKey}-${item.id}`}
                    type="button"
                    onClick={() => setActiveId(item.id)}
                    initial={
                      reducedMotion
                        ? undefined
                        : {
                            opacity: 0,
                            x: -170,
                            y: 25,
                            scale: 0.4,
                            rotate: -10,
                          }
                    }
                    animate={
                      reducedMotion
                        ? { opacity: 1 }
                        : {
                            opacity: [0, 1, 1],
                            x: [-170, -40, 0],
                            y: [20, -34, 0],
                            scale: [0.4, 1.05, 1],
                            rotate: [-10, 3, 0],
                          }
                    }
                    whileHover={reducedMotion ? undefined : { y: -5 }}
                    transition={{
                      duration: 0.55,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`relative text-left rounded-2xl border p-5 transition-colors duration-200 overflow-hidden ${
                      isSelected
                        ? 'border-[#9C2FF1] bg-[#F5EEFF] shadow-[0_10px_28px_rgba(156,47,241,0.12)]'
                        : 'border-[#E9E9EC] bg-white hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40'
                    }`}
                  >
                    {/* Soft Landing Ripple */}
                    {!reducedMotion && (
                      <motion.span
                        initial={{ scale: 0.3, opacity: 0.8 }}
                        animate={{ scale: 2.3, opacity: 0 }}
                        transition={{ duration: 0.6, delay: 0.18, ease: 'easeOut' }}
                        className="pointer-events-none absolute inset-0 m-auto w-20 h-20 rounded-full border-2 border-[#9C2FF1]/50"
                      />
                    )}

                    <div className="flex items-center justify-between gap-3 mb-3.5">
                      <div className="w-10 h-10 rounded-xl bg-[#F3E6FC] text-[#9C2FF1] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span
                        className={`text-[10px] font-medium px-2.5 py-0.5 rounded-full ${
                          item.status === 'Exploratory Research'
                            ? 'bg-[#F4F4F6] text-[#6B6870]'
                            : 'bg-[#F3E6FC] text-[#352673]'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <h3 className="font-display text-base font-bold text-[#0B0B0D]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs text-[#6B6870] leading-relaxed">
                      {item.description}
                    </p>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
