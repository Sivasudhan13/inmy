import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { PROCESS_STEPS } from '../data/company';
import { SectionHeading } from '../components/SectionHeading';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const Approach: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 80%', 'end 60%'],
  });
  const lineScaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
  });

  return (
    <section
      ref={sectionRef}
      id="process"
      className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <SectionHeading
          eyebrow="Our Development Process"
          title="From Idea to Innovation."
          description="A clear, structured engineering process designed to turn concepts into dependable digital products."
        />

        {/* Scroll-Driven Progress Line (Desktop) */}
        <div className="hidden lg:block relative mt-12 mb-6 h-1 rounded-full bg-[#E9E9EC] overflow-hidden">
          <motion.div
            style={reducedMotion ? undefined : { scaleX: lineScaleX }}
            className="h-full w-full origin-left bg-[#9C2FF1] rounded-full"
          />
        </div>

        <div className="mt-8 lg:mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {PROCESS_STEPS.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.4, delay: index * 0.06 }}
              className="rounded-xl border border-[#E9E9EC] bg-[#F7F7F9]/60 p-6 flex flex-col justify-between transition-colors duration-200 hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40"
            >
              <div>
                <span className="inline-block font-display text-sm font-bold text-[#9C2FF1] mb-3">
                  {step.number}
                </span>
                <h3 className="font-display text-lg font-bold text-[#0B0B0D]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-[#6B6870] leading-relaxed">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
