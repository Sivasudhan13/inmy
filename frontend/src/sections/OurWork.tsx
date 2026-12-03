import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PORTFOLIO_CATEGORIES, PortfolioCategory } from '../data/projects';
import { SectionHeading } from '../components/SectionHeading';
import { ProjectCard } from '../components/ProjectCard';
import { Button } from '../components/Button';
import { scrollToSection } from '../utils/scroll';
import { useReducedMotion } from '../hooks/useReducedMotion';

type DropPhase = 'idle' | 'flying' | 'dropping' | 'blasting' | 'revealed';

export const OurWork: React.FC = () => {
  const [selected, setSelected] = useState<PortfolioCategory | null>(null);
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.2 });
  const [phase, setPhase] = useState<DropPhase>(() =>
    reducedMotion ? 'revealed' : 'idle'
  );
  const [runKey, setRunKey] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      setPhase('revealed');
      return;
    }
    if (!isInView && runKey === 0) return;

    setPhase('flying');
    const tDrop = window.setTimeout(() => setPhase('dropping'), 950);
    const tBlast = window.setTimeout(() => setPhase('blasting'), 1450);
    const tReveal = window.setTimeout(() => setPhase('revealed'), 1850);

    return () => {
      window.clearTimeout(tDrop);
      window.clearTimeout(tBlast);
      window.clearTimeout(tReveal);
    };
  }, [isInView, runKey, reducedMotion]);

  const handleReplay = () => {
    if (reducedMotion) return;
    setRunKey((k) => k + 1);
  };

  return (
    <section
      ref={sectionRef}
      id="our-work"
      className="py-20 sm:py-24 bg-[#F7F7F9] border-b border-[#E9E9EC] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Selected Work"
            title="Solutions We've"
            titleMuted="Worked On."
            description="Exploring ideas and building digital solutions across different industries and technology domains."
          />

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            {!reducedMotion && phase === 'revealed' && (
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E9E9EC] bg-white hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40 px-3.5 py-2 text-xs font-semibold text-[#0B0B0D] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#9C2FF1]" />
                <span>Replay Drone Drop</span>
              </button>
            )}

            <div className="inline-flex items-center gap-2 rounded-full border border-[#E9E9EC] bg-white px-4 py-2 text-xs font-medium text-[#6B6870] shrink-0">
              <ShieldCheck className="w-4 h-4 text-[#9C2FF1]" />
              <span>Client &amp; Internal Identities Kept Confidential</span>
            </div>
          </div>
        </div>

        {/* Drone Drop + Box Blast Stage */}
        <AnimatePresence mode="wait">
          {phase !== 'revealed' ? (
            <motion.div
              key={`stage-${runKey}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              className="mt-12 relative h-72 sm:h-80 w-full flex items-center justify-center overflow-hidden"
            >
              {/* Ground Shadow Line */}
              <div
                className="absolute bottom-8 left-1/2 -translate-x-1/2 w-56 h-px bg-[#D6D6DA]"
                aria-hidden="true"
              />

              {/* Flying Drone (flies in from left -> releases box at center -> exits right) */}
              {(phase === 'flying' || phase === 'dropping') && (
                <motion.div
                  initial={{ x: '-45vw', y: -55, rotate: 6 }}
                  animate={
                    phase === 'flying'
                      ? { x: 0, y: -62, rotate: 0 }
                      : { x: '48vw', y: -95, rotate: -10 }
                  }
                  transition={{
                    duration: phase === 'flying' ? 0.9 : 0.7,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="relative z-20 flex flex-col items-center"
                >
                  <svg
                    viewBox="0 0 180 76"
                    className="w-40 sm:w-44 h-auto drop-shadow-md"
                    fill="none"
                    aria-hidden="true"
                  >
                    {/* Left & Right Spinning Rotors */}
                    <motion.ellipse
                      cx="32"
                      cy="18"
                      rx="26"
                      ry="4.5"
                      fill="#9C2FF1"
                      fillOpacity="0.35"
                      animate={{ scaleX: [1, 0.25, 1] }}
                      transition={{ duration: 0.14, repeat: Infinity }}
                      style={{ transformOrigin: '32px 18px' }}
                    />
                    <motion.ellipse
                      cx="148"
                      cy="18"
                      rx="26"
                      ry="4.5"
                      fill="#9C2FF1"
                      fillOpacity="0.35"
                      animate={{ scaleX: [0.25, 1, 0.25] }}
                      transition={{ duration: 0.14, repeat: Infinity }}
                      style={{ transformOrigin: '148px 18px' }}
                    />
                    {/* Arms */}
                    <rect x="28" y="22" width="124" height="6" rx="3" fill="#6B6870" />
                    <rect x="28" y="16" width="8" height="10" rx="2" fill="#0B0B0D" />
                    <rect x="144" y="16" width="8" height="10" rx="2" fill="#0B0B0D" />
                    {/* Drone Body */}
                    <rect
                      x="60"
                      y="20"
                      width="60"
                      height="22"
                      rx="11"
                      fill="#FFFFFF"
                      stroke="#0B0B0D"
                      strokeWidth="2"
                    />
                    <circle cx="90" cy="31" r="4.5" fill="#9C2FF1" />
                    {/* Claws */}
                    <path
                      d="M78 42 L74 56 M102 42 L106 56"
                      stroke="#0B0B0D"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>

                  {/* Cargo Box attached while flying */}
                  {phase === 'flying' && (
                    <div className="-mt-3 w-20 h-16 rounded-xl border-2 border-[#0B0B0D] bg-white shadow-md flex flex-col items-center justify-center">
                      <span className="text-[9px] font-bold tracking-widest uppercase text-[#9C2FF1]">
                        INMY
                      </span>
                      <div className="mt-1 w-10 h-1 rounded-full bg-[#E9E9EC]" />
                    </div>
                  )}
                </motion.div>
              )}

              {/* Dropped Cargo Box falling to ground */}
              {phase === 'dropping' && (
                <motion.div
                  initial={{ y: -22, scale: 1 }}
                  animate={{ y: 74, scale: [1, 1.06, 0.96, 1] }}
                  transition={{ duration: 0.45, ease: 'easeIn' }}
                  className="absolute z-10 w-24 h-20 rounded-xl border-2 border-[#0B0B0D] bg-white shadow-lg flex flex-col items-center justify-center"
                >
                  <span className="text-[10px] font-bold tracking-widest uppercase text-[#9C2FF1]">
                    INMY
                  </span>
                  <div className="mt-1.5 w-12 h-1 rounded-full bg-[#9C2FF1]/40" />
                </motion.div>
              )}

              {/* Box Blast / Burst Effect */}
              {phase === 'blasting' && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  {/* Expanding Shockwave Ring */}
                  <motion.div
                    initial={{ scale: 0.2, opacity: 0.95 }}
                    animate={{ scale: 3.4, opacity: 0 }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className="w-28 h-28 rounded-full border-4 border-[#9C2FF1]"
                  />
                  {/* Secondary Lavender Flash */}
                  <motion.div
                    initial={{ scale: 0.3, opacity: 0.8 }}
                    animate={{ scale: 2.6, opacity: 0 }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                    className="absolute w-28 h-28 rounded-full bg-[#F3E6FC]"
                  />
                  {/* Flying Burst Shards / Particles */}
                  {[
                    { x: -120, y: -70, r: -45 },
                    { x: 125, y: -65, r: 45 },
                    { x: -150, y: 15, r: -80 },
                    { x: 150, y: 20, r: 80 },
                    { x: -85, y: 75, r: -30 },
                    { x: 90, y: 70, r: 35 },
                    { x: 0, y: -95, r: 15 },
                  ].map((shard, i) => (
                    <motion.div
                      key={i}
                      initial={{ x: 0, y: 40, scale: 1, opacity: 1, rotate: 0 }}
                      animate={{
                        x: shard.x,
                        y: shard.y,
                        scale: 0.3,
                        opacity: 0,
                        rotate: shard.r,
                      }}
                      transition={{ duration: 0.42, ease: 'easeOut' }}
                      className={`absolute w-4 h-4 rounded-sm ${
                        i % 2 === 0 ? 'bg-[#9C2FF1]' : 'bg-[#0B0B0D]'
                      }`}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            /* Revealed Cards Bursting Out into the Grid */
            <motion.div
              key={`grid-${runKey}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {PORTFOLIO_CATEGORIES.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={
                    reducedMotion
                      ? undefined
                      : { opacity: 0, scale: 0.65, y: 24 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 260,
                    damping: 22,
                    delay: index * 0.06,
                  }}
                >
                  <ProjectCard
                    item={item}
                    index={index}
                    onSelect={setSelected}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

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
            aria-labelledby="portfolio-modal-title"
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
                onClick={() => setSelected(null)}
                className="absolute top-5 right-5 w-9 h-9 rounded-lg border border-[#E9E9EC] bg-white flex items-center justify-center text-[#6B6870] hover:text-[#0B0B0D] hover:bg-[#F5EEFF]"
                aria-label="Close details"
              >
                <X className="w-4 h-4" />
              </button>

              <span className="inline-flex items-center rounded-full bg-[#F3E6FC] px-3 py-1 text-xs font-semibold text-[#352673]">
                {selected.techCategory}
              </span>

              <h3
                id="portfolio-modal-title"
                className="mt-3 font-display text-2xl font-bold text-[#0B0B0D]"
              >
                {selected.category}
              </h3>

              <p className="mt-3 text-sm sm:text-base text-[#6B6870] leading-relaxed">
                {selected.description}
              </p>

              <div className="mt-4 rounded-xl bg-[#F7F7F9] border border-[#E9E9EC] p-3.5 text-xs text-[#6B6870] leading-relaxed">
                {selected.scopeNote}
              </div>

              <div className="mt-5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#0B0B0D] mb-2.5">
                  Key Capabilities &amp; Scope
                </h4>
                <ul className="space-y-2">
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
              </div>

              <div className="mt-7 pt-5 border-t border-[#E9E9EC] flex items-center justify-between gap-3">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => {
                    setSelected(null);
                    scrollToSection('contact');
                  }}
                >
                  <span>Discuss a Similar Solution</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelected(null)}
                >
                  Close
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
