import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Brain,
  Code2,
  Cpu,
  Globe,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { COMPANY_INFO, HERO_CONTENT } from '../data/company';
import { scrollToSection } from '../utils/scroll';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const Hero: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const trayY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const trayScale = useTransform(scrollYProgress, [0, 1], [1, 1.02]);
  const iconsY = useTransform(scrollYProgress, [0, 1], [0, -48]);

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative bg-white pt-16 sm:pt-24 pb-0 overflow-hidden border-b border-[#E9E9EC]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative">
        {/* Floating Left & Right Tech Icons (Visible on Mobile & Desktop) */}
        <motion.div
          style={reducedMotion ? undefined : { y: iconsY }}
          className="pointer-events-none"
          aria-hidden="true"
        >
          <div
            style={{ animationDelay: '0s' }}
            className="animate-drift absolute left-2 sm:left-6 top-2 sm:top-10 w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl border border-[#E9E9EC] bg-white shadow-[0_8px_24px_rgba(11,11,13,0.06)] flex items-center justify-center text-[#9C2FF1]"
          >
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div
            style={{ animationDelay: '1.5s' }}
            className="animate-drift-slow absolute left-1 sm:left-2 top-44 sm:top-48 w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl border border-[#E9E9EC] bg-white shadow-[0_8px_24px_rgba(11,11,13,0.06)] flex items-center justify-center text-[#352673]"
          >
            <Brain className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div
            style={{ animationDelay: '3s' }}
            className="animate-drift absolute left-3 sm:left-14 top-[21rem] sm:top-80 w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl border border-[#E9E9EC] bg-white shadow-[0_8px_24px_rgba(11,11,13,0.06)] flex items-center justify-center text-[#0B0B0D]"
          >
            <Smartphone className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>

          {/* Floating Right Tech Icons */}
          <div
            style={{ animationDelay: '0.8s' }}
            className="animate-drift-slow absolute right-2 sm:right-8 top-2 sm:top-6 w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl border border-[#E9E9EC] bg-white shadow-[0_8px_24px_rgba(11,11,13,0.06)] flex items-center justify-center text-[#0B0B0D]"
          >
            <Code2 className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div
            style={{ animationDelay: '2.2s' }}
            className="animate-drift absolute right-1 sm:right-2 top-40 sm:top-44 w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl border border-[#E9E9EC] bg-white shadow-[0_8px_24px_rgba(11,11,13,0.06)] flex items-center justify-center text-[#9C2FF1]"
          >
            <Globe className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div
            style={{ animationDelay: '3.6s' }}
            className="animate-drift-slow absolute right-3 sm:right-14 top-[21rem] sm:top-76 w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl border border-[#E9E9EC] bg-white shadow-[0_8px_24px_rgba(11,11,13,0.06)] flex items-center justify-center text-[#352673]"
          >
            <Cpu className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </motion.div>

        {/* Centered Hero Copy with Generous Breathing Room */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl mx-auto text-center pt-10 sm:pt-14 pb-16 sm:pb-24 px-6 sm:px-0 min-h-[54vh] flex flex-col justify-center"
        >
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[4rem] font-extrabold tracking-tight leading-[1.06]">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="block text-[#0B0B0D]"
            >
              Technology That Turns
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.14 }}
              className="block text-[#9A9BA1] font-semibold mt-1"
            >
              Ideas Into Reality.
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.22 }}
            className="mt-7 text-base sm:text-lg text-[#6B6870] max-w-xl mx-auto leading-relaxed"
          >
            {HERO_CONTENT.description}
          </motion.p>

          {/* Centered Pill CTA Row */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.3 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-3.5"
          >
            <a
              href={COMPANY_INFO.contact.phoneHref}
              className="group inline-flex items-center gap-2 rounded-full bg-[#9C2FF1] hover:bg-[#8722d9] text-white text-sm font-semibold px-6 py-3 shadow-[0_8px_22px_rgba(156,47,241,0.28)] transition-all hover:-translate-y-0.5"
            >
              <span>Call {COMPANY_INFO.contact.phoneDisplay}</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>

            <a
              href={COMPANY_INFO.contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white border border-[#E9E9EC] hover:border-[#9C2FF1]/40 hover:bg-[#F5EEFF] text-[#0B0B0D] text-sm font-medium px-6 py-3 shadow-sm transition-all hover:-translate-y-0.5"
            >
              <span>WhatsApp us</span>
            </a>

            <button
              type="button"
              onClick={() => scrollToSection('our-work')}
              className="group inline-flex items-center gap-2 rounded-full bg-white border border-[#0B0B0D]/20 hover:border-[#9C2FF1]/50 hover:bg-[#F5EEFF] text-[#0B0B0D] text-sm font-medium px-6 py-3 transition-all hover:-translate-y-0.5"
            >
              <span>{HERO_CONTENT.primaryCta}</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </motion.div>
        </motion.div>

        {/* Bottom Lavender-Tinted Showcase Tray with 5 Interactive App/Platform Mockups */}
        <motion.div
          style={reducedMotion ? undefined : { y: trayY, scale: trayScale }}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="relative max-w-5xl mx-auto rounded-t-3xl border border-b-0 border-[#E9E9EC] bg-gradient-to-b from-[#F3E6FC]/75 via-[#F7F7F9] to-[#F7F7F9] px-4 sm:px-8 pt-8 pb-0 overflow-hidden"
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 items-end">
            {/* Frame 1 */}
            <motion.div
              whileHover={reducedMotion ? undefined : { y: -8 }}
              transition={{ type: 'spring', stiffness: 280, damping: 22 }}
              className="rounded-t-2xl border border-b-0 border-[#D6D6DA] bg-white p-3 shadow-sm h-44 sm:h-48 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-[#0B0B0D]">AI Assistant</span>
                <span className="w-2 h-2 rounded-full bg-[#9C2FF1] animate-pulse" />
              </div>
              <div className="space-y-2">
                <div className="rounded-lg bg-[#F5EEFF] p-2">
                  <div className="h-1.5 w-3/4 rounded bg-[#9C2FF1]/40 mb-1" />
                  <div className="h-1.5 w-1/2 rounded bg-[#9C2FF1]/25" />
                </div>
                <div className="h-8 rounded-lg bg-[#F7F7F9] border border-[#E9E9EC]" />
              </div>
            </motion.div>

            {/* Frame 2 */}
            <motion.div
              whileHover={reducedMotion ? undefined : { y: -8 }}
              transition={{ type: 'spring', stiffness: 280, damping: 22 }}
              className="rounded-t-2xl border border-b-0 border-[#D6D6DA] bg-white p-3 shadow-sm h-48 sm:h-52 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-[#0B0B0D]">Mobile App</span>
                <span className="text-[9px] font-medium text-[#9C2FF1]">iOS &amp; Android</span>
              </div>
              <div className="space-y-2">
                <div className="h-16 rounded-xl bg-[#0B0B0D] p-2.5 flex flex-col justify-end">
                  <div className="h-1.5 w-1/2 rounded bg-white/70" />
                </div>
                <div className="h-7 rounded-lg bg-[#F7F7F9] border border-[#E9E9EC]" />
              </div>
            </motion.div>

            {/* Frame 3 (Center Elevated) */}
            <motion.div
              whileHover={reducedMotion ? undefined : { y: -10 }}
              transition={{ type: 'spring', stiffness: 280, damping: 22 }}
              className="hidden sm:flex rounded-t-2xl border border-b-0 border-[#9C2FF1]/40 bg-white p-3.5 shadow-md h-52 sm:h-56 flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-[#0B0B0D]">INMY Platform</span>
                <span className="rounded-full bg-[#F3E6FC] px-2 py-0.5 text-[9px] font-semibold text-[#352673]">
                  Active
                </span>
              </div>
              <div className="space-y-2">
                <div className="rounded-xl bg-[#F7F7F9] border border-[#E9E9EC] p-2.5">
                  <div className="text-[10px] font-semibold text-[#0B0B0D]">
                    System Workflow
                  </div>
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#E9E9EC] overflow-hidden">
                    <motion.div
                      animate={reducedMotion ? undefined : { width: ['45%', '85%', '65%', '85%'] }}
                      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                      className="h-full w-4/5 rounded-full bg-[#9C2FF1]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="h-9 rounded-lg bg-[#F5EEFF]" />
                  <div className="h-9 rounded-lg bg-[#F7F7F9] border border-[#E9E9EC]" />
                </div>
              </div>
            </motion.div>

            {/* Frame 4 */}
            <motion.div
              whileHover={reducedMotion ? undefined : { y: -8 }}
              transition={{ type: 'spring', stiffness: 280, damping: 22 }}
              className="hidden lg:flex rounded-t-2xl border border-b-0 border-[#D6D6DA] bg-white p-3 shadow-sm h-48 sm:h-52 flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-[#0B0B0D]">Neuroscience</span>
                <span className="text-[9px] text-[#6B6870]">R&amp;D</span>
              </div>
              <div className="space-y-2">
                <svg viewBox="0 0 120 40" className="w-full h-10" fill="none" aria-hidden="true">
                  <motion.path
                    d="M4 20 Q 18 6, 32 20 T 60 20 T 88 20 T 116 20"
                    stroke="#9C2FF1"
                    strokeWidth="2"
                    animate={
                      reducedMotion
                        ? undefined
                        : {
                            d: [
                              'M4 20 Q 18 6, 32 20 T 60 20 T 88 20 T 116 20',
                              'M4 20 Q 18 34, 32 20 T 60 20 T 88 20 T 116 20',
                              'M4 20 Q 18 6, 32 20 T 60 20 T 88 20 T 116 20',
                            ],
                          }
                    }
                    transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                  />
                </svg>
                <div className="h-7 rounded-lg bg-[#F7F7F9] border border-[#E9E9EC]" />
              </div>
            </motion.div>

            {/* Frame 5 */}
            <motion.div
              whileHover={reducedMotion ? undefined : { y: -8 }}
              transition={{ type: 'spring', stiffness: 280, damping: 22 }}
              className="hidden lg:flex rounded-t-2xl border border-b-0 border-[#D6D6DA] bg-white p-3 shadow-sm h-44 sm:h-48 flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-[#0B0B0D]">Automation</span>
                <span className="w-2 h-2 rounded-full bg-[#352673]" />
              </div>
              <div className="space-y-2">
                <div className="h-8 rounded-lg bg-[#F7F7F9] border border-[#E9E9EC]" />
                <div className="h-8 rounded-lg bg-[#F3E6FC]" />
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
